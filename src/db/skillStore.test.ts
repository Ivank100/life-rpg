import { beforeEach, describe, expect, it } from 'vitest';
import { openDb, type DB } from './client';
import { doneSteps, lastTicks, tickStep, untickSteps } from './skillStore';

let db: DB;

beforeEach(() => {
  db = openDb(':memory:');
});

describe('tickStep', () => {
  it('ticks everything up to a step you already reached, and pays for all of it', () => {
    expect(tickStep(db, 'running-distance', 3)).toMatchObject({ ok: true, value: { steps: [1, 2, 3], reward: { xp: 175, after: { level: 3 } } } });
    expect(doneSteps(db).get('running-distance')).toEqual([1, 2, 3]);
    expect(tickStep(db, 'running-distance', 2).ok).toBe(false);
  });

  it('keeps a path closed until the one before it is finished', () => {
    expect(tickStep(db, 'body-v-sit-manna', 1)).toEqual({ ok: false, error: 'Finish L-sit first.' });
    tickStep(db, 'body-l-sit', 5);
    expect(tickStep(db, 'body-v-sit-manna', 1).ok).toBe(true);
  });

  it('refuses paths it doesn’t know, including Chess, which has its own store', () => {
    expect(tickStep(db, 'nope', 1).ok).toBe(false);
    expect(tickStep(db, 'chess-board', 1).ok).toBe(false);
  });
});

it('lastTicks is when each path’s latest step was ticked', () => {
  tickStep(db, 'geography-land', 2, new Date('2026-12-08T10:00:00Z'));
  tickStep(db, 'geography-land', 1, new Date('2026-12-09T10:00:00Z'));
  expect([...lastTicks(db)]).toEqual([['geography-land', new Date('2026-12-09T10:00:00Z')]]);
});

describe('untickSteps', () => {
  it('takes back exactly what was ticked', () => {
    tickStep(db, 'running-distance', 1);
    tickStep(db, 'running-distance', 3);
    expect(untickSteps(db, 'running-distance', [2]).ok).toBe(false);
    expect(untickSteps(db, 'running-distance', [2, 3]).ok).toBe(true);
    expect(doneSteps(db).get('running-distance')).toEqual([1]);
  });
});
