import {installCozyMusic} from './cozy-music.js'
import {installMotion} from './cozy-motion.js'
installMotion()
const labels={
 '音樂':'Music',
 '點一下播放音樂':'Play music','關閉背景音樂':'Turn music off','開啟背景音樂':'Turn music on',
 '等待點擊播放':'Tap to play','音樂已關閉':'Music off','音量為零':'Volume is zero',
 '播放中':'Playing','音樂載入失敗':'Music could not load','音樂載入中':'Loading music',
 '音樂暫停':'Music paused','準備播放':'Preparing music','自選配樂 · Selected Theme':'Selected Theme','鋼琴配樂 · Piano Theme':'Piano Theme'
}
let english=false
try{english=localStorage.getItem('cozy.detailPreview5.v1.roomloom.language')==='en'}catch{}
document.documentElement.dataset.cozyMusicBootstrap='early'
installCozyMusic(value=>english?labels[value]||value:value)
