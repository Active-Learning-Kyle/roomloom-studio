import test from 'node:test'
import assert from 'node:assert/strict'
import { normalizeLayout, updateLayoutPreference, layoutOptions, PANEL_SPECS } from '../src/ui-layout.js'

test('layouts validate keys, devices and panel-specific positions',()=>{
  const prefs=normalizeLayout({desktop:{workspace:'right',stance:'tr',toast:'mc',unknown:'tr'},mobile:{workspace:'bl',inspector:'mr',nav:'bc',rail:'right'}})
  assert.deepEqual(prefs,{desktop:{workspace:'right',toast:'mc'},mobile:{workspace:'bl',nav:'bc'}})
  assert.deepEqual(normalizeLayout(null),{desktop:{},mobile:{}})
  assert.equal(PANEL_SPECS.length,22)
  assert.deepEqual(layoutOptions('inspector','mobile'),['tc','mc','bc'])
})
test('changing and resetting one panel cannot mutate other device profiles',()=>{
  const initial={desktop:{workspace:'right',toast:'bc'},mobile:{toast:'tc',stance:'bl'}}
  const next=updateLayoutPreference(initial,'mobile','toast','br')
  assert.equal(next.mobile.toast,'br')
  assert.equal(initial.mobile.toast,'tc')
  assert.deepEqual(next.desktop,initial.desktop)
  assert.deepEqual(updateLayoutPreference(next,'mobile','toast','').mobile,{stance:'bl'})
})
