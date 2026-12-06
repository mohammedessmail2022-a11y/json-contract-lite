import test from 'node:test';
import assert from 'node:assert/strict';
import { compareShape } from '../src/cli.js';
test('finds missing fields and wrong primitive types', () => { assert.deepEqual(compareShape({ user:{name:'',age:0} }, {user:{age:'old'}}), [{path:'$.user.age',expected:'number',actual:'string',issue:'type'},{path:'$.user.name',expected:'string',actual:'missing',issue:'missing'}]); });
test('supports arrays and null', () => { assert.deepEqual(compareShape({items:[{id:0}], meta:null}, {items:[{id:1}],meta:null}), []); });
test('reports root mismatch', () => { assert.equal(compareShape([], {}).at(0).path, '$'); });
