import assert from 'node:assert/strict';
import { test } from 'node:test';
import { learningPage, quizResult } from './learning.js';

test('灵渠志小考随对应关卡通关而解锁，不直接显示答案', () => {
  const numeral = Array.from({ length: 12 }, (_, index) => index + 1);
  const overview = learningPage({}, numeral);
  assert.equal((overview.match(/未启/g) || []).length, 4);
  assert.doesNotMatch(overview, /data-quiz=/);
  const first = learningPage({ 0: 1 }, numeral);
  assert.match(first, /data-quiz="0"/);
  assert.doesNotMatch(first, /data-quiz="1"|答对了/);
  assert.equal(quizResult(1, 0, { 0: 3 }), null);
  assert.equal(quizResult(1, 0, { 3: 1 })?.correct, true);
  assert.equal(quizResult(1, 1, { 3: 1 })?.correct, false);
  assert.equal(quizResult(1, 3, { 3: 1 }), null);
});

test('两个遗产项目的年份及来源分别标注', () => {
  const page = learningPage({}, []);
  assert.match(page, /2013年.*世界遗产预备名单/);
  assert.match(page, /2018年.*国际灌排委员会.*世界灌溉工程遗产/);
  assert.match(page, /whc\.unesco\.org\/en\/tentativelists\/5814/);
  assert.match(page, /icid-ciid\.org\/award\/his_details\/101/);
});
