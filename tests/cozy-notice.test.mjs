import {test} from 'node:test'
import assert from 'node:assert/strict'
import {noticeHold,noticeLength} from '../src/cozy-notice.js'
import {readFileSync} from 'node:fs'
test('short notices and arrival share the same title size, and lengthy feedback gets time to read',()=>{
 assert.equal(noticeLength('歡迎到家'),'short')
 assert.equal(noticeLength('已保存修改'),'short')
 assert.equal(noticeHold('已保存修改'),3000)
 assert.equal(noticeLength('所选放置面空间不足，或不适合这种物品。请换一个位置。'),'long')
 assert.ok(noticeHold('提醒'.repeat(30))>3000)
 assert.equal(noticeHold('提醒'.repeat(500)),4800)
 const style=readFileSync(new URL('../src/cozy-preview.css',import.meta.url),'utf8')
 assert.match(style,/#toast\.cozyNotice:not\(\[data-ui-position\]\)/)
 assert.match(style,/pointer-events:none/)
 assert.match(style,/cozyNoticeOut 1s ease both/)
})
