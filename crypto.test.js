import test from 'node:test';
import assert from 'node:assert/strict';
import {encryptDemo,signatureDemo,pixelPattern} from '../src/crypto.js';
test('ML-KEM + HKDF + AES-GCM round trips and rejects tampering', async()=>{
  for(const msg of ['The cat has nine lives.','🐈 quantum cat','']){
    const r=await encryptDemo(msg);
    assert.equal(r.matched,true); assert.equal(r.recovered,msg); assert.equal(r.tamperRejected,true);
    assert.equal(r.publicKeyBytes,1184); assert.equal(r.encapsulationBytes,1088);
    assert.match(r.publicKeyFingerprint,/^[0-9a-f]{64}$/);
    assert.equal(pixelPattern(r.publicKeyFingerprint).length,64);
  }
});
test('ML-DSA verifies genuine signatures and rejects changed messages',()=>{
  for(const msg of ['QCAT','🐈','']){
    const r=signatureDemo(msg);
    assert.equal(r.valid,true);assert.equal(r.tamperedValid,false);
    assert.equal(r.publicKeyBytes,1952);assert.equal(r.signatureBytes,3309);
  }
});
test('pixel mapping is deterministic and rejects malformed input',()=>{
  const h='0123456789abcdef'.repeat(4);
  assert.deepEqual(pixelPattern(h),pixelPattern(h));
  assert.deepEqual(pixelPattern(h).slice(0,4),[0,1,2,3]);
  assert.throws(()=>pixelPattern('bad'));
});
