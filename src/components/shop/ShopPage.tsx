'use client';
/**
 * The shop: your hero before Prague on the left, the shelves on the right (the owner's pick, 16 Dec). Tapping an item
 * tries it on; tapping one you own wears it. There's no separate wardrobe.
 */
import Image from 'next/image';
import { useMemo, useState, useTransition } from 'react';
import type { ActionResult } from '@/lib/actionResult';
import { gearArt, gearView } from '@/lib/game/dress';
import { lookArt, type HeroLook } from '@/lib/game/look';
import { findItem, itemPicture, SETS, SHOP, SLOT_NAMES, SLOTS, type Gear, type ShopItem, type Slot } from '@/lib/game/shop';
import { hero } from '@/lib/heroArt';
import { buyItemAction, takeOffAction, wearItemAction } from '@/server/actions/shop';
import { Back, Book } from '../book/Book';
import { Coin } from './Coin';
import styles from './ShopPage.module.css';

interface Props {
  name: string;
  look: HeroLook;
  gear: Gear;
  /** Ids of the items bought. */
  owned: readonly string[];
  coins: number;
}

/** Clothes are worn, weapons carried. */
const WORDS = { clothes: { on: 'Wear', now: 'Wearing', off: 'Take off' }, weapon: { on: 'Carry', now: 'Carrying', off: 'Put away' } };
const words = (slot: Slot) => WORDS[slot === 'weapon' ? 'weapon' : 'clothes'];

const amount = (n: number) => n.toLocaleString('en-US');

export function ShopPage({ name, look, gear, owned, coins }: Props) {
  const [slot, setSlot] = useState<Slot>('head');
  const [pickedId, setPicked] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [busy, start] = useTransition();
  const picked = findItem(pickedId);
  const has = (item: ShopItem) => owned.includes(item.id);
  const wears = (item: ShopItem) => gear[item.slot] === item.id;

  const run = (action: () => Promise<ActionResult>) =>
    start(async () => {
      setError('');
      const result = await action().catch(() => ({ ok: false as const, error: 'Couldn’t reach the app. Check the connection and try again.' }));
      if (!result.ok) setError(result.error);
    });
  const tap = (item: ShopItem) => {
    setError('');
    setPicked(item.id);
    if (has(item) && !wears(item)) run(() => wearItemAction(item.id));
  };
  const open = (next: Slot) => {
    setSlot(next);
    setPicked(null);
    setError('');
  };

  // What's worn, with the item being tried on over it
  const tried = picked && !has(picked) ? picked : undefined;
  const shown = JSON.stringify(tried ? { ...gear, [tried.slot]: tried.id } : gear);
  const figure = useMemo(() => {
    const wearing: Gear = JSON.parse(shown);
    return { drawing: { __html: hero({ ...lookArt(look), ...gearArt(wearing, look.sex) }) }, view: gearView(wearing).join(' ') };
  }, [look, shown]);

  return (
    <Book>
      <div className={styles.sheet}>
        <section className={styles.stage} aria-label={name}>
          <div className={styles.prague} />
          {/* Our own drawing: it only gets colours, numbers and names from fixed lists */}
          <svg viewBox={figure.view} aria-hidden="true" dangerouslySetInnerHTML={figure.drawing} />
          <div className={styles.card} aria-live="polite">
            {picked ? (
              <>
                <h2>{picked.name}</h2>
                {picked.set && (
                  <p>
                    {SETS[picked.set]} set, {SHOP.filter((i) => i.set === picked.set && has(i)).length} of 4 yours
                  </p>
                )}
                {!has(picked) ? (
                  coins >= picked.price ? (
                    <>
                      <button type="button" className={styles.buy} disabled={busy} onClick={() => run(() => buyItemAction(picked.id))}>
                        Buy for <Coin /> {amount(picked.price)}
                      </button>
                      <p>You’ll have {amount(coins - picked.price)} left</p>
                    </>
                  ) : (
                    <p className={styles.short}>
                      You need <b>{amount(picked.price - coins)}</b> more coins
                    </p>
                  )
                ) : wears(picked) ? (
                  <button type="button" className={styles.plain} disabled={busy} onClick={() => run(() => takeOffAction(picked.slot))}>
                    {words(picked.slot).off}
                  </button>
                ) : (
                  <button type="button" className={styles.buy} disabled={busy} onClick={() => run(() => wearItemAction(picked.id))}>
                    {words(picked.slot).on}
                  </button>
                )}
              </>
            ) : (
              <>
                <h2>{name}</h2>
                <p>Tap an item to try it on</p>
              </>
            )}
            {error && <p role="alert">{error}</p>}
          </div>
        </section>
        <div className={styles.side}>
          <header className={styles.top}>
            <Back href="/">Hero</Back>
            <h1>Shop</h1>
            <p className={styles.purse}>
              <Coin /> {coins < 0 ? `owes ${amount(-coins)}` : amount(coins)}
              <span className="sr-only"> coins</span>
            </p>
          </header>
          <div className={styles.tabs} role="group" aria-label="Kinds of items">
            {SLOTS.map((s) => (
              <button key={s} type="button" aria-pressed={s === slot} onClick={() => open(s)}>
                {SLOT_NAMES[s]}
              </button>
            ))}
          </div>
          <div className={styles.room}>
            <ul key={slot} className={styles.shelf} aria-label={SLOT_NAMES[slot]}>
              {SHOP.filter((item) => item.slot === slot).map((item) => (
                <li key={item.id}>
                  <button type="button" className={`${item.id === pickedId ? styles.picked : ''} ${!has(item) && coins < item.price ? styles.dear : ''}`} onClick={() => tap(item)}>
                    <Image src={itemPicture(item, look.sex)} alt="" width={340} height={340} unoptimized />
                    <span>{item.name}</span>{' '}
                    {has(item) ? (
                      <em className={styles.yours}>{wears(item) ? words(slot).now : words(slot).on}</em>
                    ) : (
                      <em>
                        <Coin /> {amount(item.price)}
                        <span className="sr-only"> coins</span>
                      </em>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </Book>
  );
}
