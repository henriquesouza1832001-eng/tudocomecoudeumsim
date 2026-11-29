import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, statSync } from 'node:fs'
import { GIFT_PHOTOS, giftPhotoFor, giftPhotoPath } from '../src/gift-photos.js'
import { GIFT_PRESETS } from '../src/gift-presets.js'

test('every ready-made gift has its own light photo file', () => {
  for (const item of GIFT_PRESETS.flatMap((preset) => preset.items)) assert.notEqual(giftPhotoFor(item.title), giftPhotoPath('presente'), item.title)
  for (const name of GIFT_PHOTOS) {
    const file = new URL(`../public${giftPhotoPath(name)}`, import.meta.url)
    assert.ok(existsSync(file), name)
    assert.ok(statSync(file).size < 90000, `${name} pesa demais`)
  }
})

test('gifts written by the couple borrow a similar photo or the generic one', () => {
  assert.equal(giftPhotoFor('Aparelho de jantar azul'), giftPhotoPath('jogo-de-pratos'))
  assert.equal(giftPhotoFor('Algo que ninguém previu'), giftPhotoPath('presente'))
})
