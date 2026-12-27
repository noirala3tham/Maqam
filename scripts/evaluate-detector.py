#!/usr/bin/env python3
"""Group-held-out evaluation of human-recitation pitch features; no audio leaves repository."""
import base64, json, re
from pathlib import Path
import numpy as np
from sklearn.metrics import accuracy_score, balanced_accuracy_score
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import make_pipeline
from sklearn.linear_model import LogisticRegression
from sklearn.svm import SVC

s=Path('user-model.js').read_text(encoding='utf8')
def field(name):
    return base64.b64decode(re.search(r'\b'+name+r':"([^"]+)"',s).group(1))
x=np.frombuffer(field('vectors'),dtype=np.uint8).reshape(-1,384).astype('float32')/255
y=np.frombuffer(field('labels'),dtype=np.uint8)
groups=np.frombuffer(field('groups'),dtype='<u2')
assert len(x)==len(y)==len(groups)
unique=np.unique(groups)
labels=np.array([np.bincount(y[groups==g],minlength=8).argmax() for g in unique])
train_g,test_g=train_test_split(unique,test_size=.25,stratify=labels,random_state=2027)
train=np.isin(groups,train_g);test=np.isin(groups,test_g)
def transform(kind):
    hist=x[:,:144].reshape(-1,3,48)
    inv=np.abs(np.fft.rfft(hist,axis=-1))[:,:,1:25].reshape(len(x),-1)
    interval=x[:,144:]
    if kind=='interval':return interval
    if kind=='fourier':return np.concatenate([interval,inv],axis=1)
    tonic=np.argmax(hist[:,2],axis=1)
    aligned=np.array([np.roll(h,-int(k),axis=1) for h,k in zip(hist,tonic)])
    return np.concatenate([interval,aligned.reshape(len(x),-1)],axis=1)
def grouped_accuracy(model,features,indices):
    prob=model.predict_proba(features[indices])
    actual=y[indices];gs=groups[indices];pred=[];truth=[]
    for g in np.unique(gs):
        select=gs==g
        truth.append(np.bincount(actual[select],minlength=8).argmax())
        pred.append(prob[select].mean(axis=0).argmax())
    return accuracy_score(truth,pred),balanced_accuracy_score(truth,pred),len(pred),np.bincount(truth,minlength=8).tolist(),np.bincount([a for a,b in zip(truth,pred) if a==b],minlength=8).tolist()
dev_g,val_g=train_test_split(train_g,test_size=.27,stratify=np.array([labels[np.where(unique==g)[0][0]] for g in train_g]),random_state=2028)
dev=np.isin(groups,dev_g);val=np.isin(groups,val_g)
results=[]
for feature in ('interval','fourier','aligned'):
    z=transform(feature)
    for model_name in ('logistic','rbf'):
        for c in (.05,.5,5,50):
            model=(LogisticRegression(C=c,max_iter=1500,class_weight='balanced') if model_name=='logistic' else SVC(C=c,kernel='rbf',gamma='scale',probability=True,class_weight='balanced',random_state=0))
            pipe=make_pipeline(StandardScaler(),model)
            pipe.fit(z[dev],y[dev])
            a,b,n,_,_=grouped_accuracy(pipe,z,val)
            results.append((round(a,5),round(b,5),feature,model_name,c))
results.sort(reverse=True)
print('Rows:',len(x),'Files:',len(unique),'train:',len(train_g),'holdout:',len(test_g),flush=True)
print('Top validation candidates:',results[:10],flush=True)
for _,_,feature,model_name,c in results[:3]:
    z=transform(feature)
    model=LogisticRegression(C=c,max_iter=1500,class_weight='balanced') if model_name=='logistic' else SVC(C=c,kernel='rbf',gamma='scale',probability=True,class_weight='balanced',random_state=0)
    pipe=make_pipeline(StandardScaler(),model)
    pipe.fit(z[train],y[train])
    acc,balanced,n,counts,hits=grouped_accuracy(pipe,z,test)
    print('HOLDOUT',feature,model_name,c,'accuracy',round(acc,4),'balanced',round(balanced,4),'correct',round(acc*n),'of',n,'class-counts',counts,'class-hits',hits,flush=True)

# Export the prespecified validation winner only after the held-out gate succeeds.
import os
if os.environ.get('EXPORT_MODEL')=='1':
    z=transform('fourier')
    candidate=make_pipeline(StandardScaler(),LogisticRegression(C=.05,max_iter=1500,class_weight='balanced'))
    candidate.fit(z[train],y[train])
    heldout=grouped_accuracy(candidate,z,test)[0]
    if heldout<.80: raise SystemExit('Held-out accuracy below deployment gate')
    candidate.fit(z,y)
    scaler,linear=candidate.steps[0][1],candidate.steps[1][1]
    def encoded(array):
        return base64.b64encode(np.asarray(array,dtype='<f4').tobytes()).decode('ascii')
    payload={
        'version':2,'dimensions':z.shape[1],'classes':linear.classes_.tolist(),
        'mean':encoded(scaler.mean_),'scale':encoded(scaler.scale_),
        'coef':encoded(linear.coef_),'intercept':encoded(linear.intercept_),
        'heldout':round(float(heldout),4),'heldoutFiles':int(len(test_g))
    }
    Path('detector-model-v2.js').write_text(
        '// Trained on expert-labeled human pitch features; contains no audio.\n'
        +'window.MAQAM_CLASSIFIER_V2='+json.dumps(payload,separators=(',',':'))+';\n',
        encoding='utf8')
    print('Exported model:',payload['dimensions'],'features; held-out accuracy',payload['heldout'],flush=True)
