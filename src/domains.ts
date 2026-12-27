/** Mail providers with many users, the largest ones first. Mistakes are corrected to these. */
export const POPULAR = (
  'gmail.com yahoo.com hotmail.com outlook.com icloud.com aol.com live.com msn.com googlemail.com ymail.com ' +
  'protonmail.com proton.me comcast.net verizon.net sbcglobal.net bellsouth.net rocketmail.com mail.com ' +
  'yahoo.co.uk hotmail.co.uk btinternet.com yahoo.co.in yahoo.in rediffmail.com yahoo.com.br hotmail.fr yahoo.fr ' +
  'orange.fr wanadoo.fr laposte.net web.de gmx.de gmx.net gmx.at t-online.de freenet.de hotmail.de yahoo.de outlook.de ' +
  'hotmail.it yahoo.it libero.it virgilio.it hotmail.es yahoo.es outlook.es yahoo.co.jp yahoo.com.au bigpond.com ' +
  'optusnet.com.au yahoo.ca sympatico.ca rogers.com earthlink.net charter.net optonline.net fastmail.com zoho.com ' +
  'mail.ru yandex.ru yandex.com naver.com daum.net hanmail.net uol.com.br bol.com.br terra.com.br ziggo.nl ' +
  'hotmail.nl telenet.be skynet.be bluewin.ch seznam.cz wp.pl interia.pl'
).split(' ');

/** Real domains that look like a mistake. They are never corrected. */
export const REAL = new Set(
  (
    'gmx.com gmx.ch gmx.us gmx.co.uk gmx.fr email.com hey.com me.com mac.com qq.com sky.com inbox.com hushmail.com tutanota.com ' +
    'tuta.com tuta.io duck.com pm.me aim.com cox.net att.net live.co.uk live.ca live.fr live.nl live.it live.de live.in live.com.au ' +
    'live.com.mx live.com.pt live.be live.dk live.se live.no live.cn live.jp hotmail.ca hotmail.be hotmail.se hotmail.no hotmail.ch ' +
    'hotmail.com.br hotmail.com.ar hotmail.com.tr hotmail.co.jp hotmail.co.nz hotmail.co.th hotmail.gr hotmail.dk hotmail.fi ' +
    'yahoo.co.id yahoo.co.nz yahoo.co.za yahoo.co.kr yahoo.co.th yahoo.com.ar yahoo.com.mx yahoo.com.co yahoo.com.sg yahoo.com.hk ' +
    'yahoo.com.ph yahoo.com.vn yahoo.com.my yahoo.com.tw yahoo.com.tr yahoo.com.cn yahoo.cn yahoo.ie yahoo.gr yahoo.se yahoo.dk ' +
    'yahoo.no yahoo.pl yahoo.ro yahoo.be yahoo.nl yahoo.at yahoo.ch yahoo.pt outlook.fr outlook.it outlook.pt outlook.in outlook.jp ' +
    'outlook.kr outlook.ie outlook.be outlook.at outlook.dk outlook.cz outlook.co.id outlook.co.th outlook.com.br outlook.com.au ' +
    'outlook.com.ar outlook.com.tr outlook.com.gr outlook.com.vn outlook.sa outlook.cl outlook.hu outlook.lv outlook.ph outlook.sg ' +
    'outlook.sk fastmail.fm fastmail.net protonmail.ch zohomail.com yandex.ua yandex.by yandex.kz bk.ru inbox.ru list.ru rambler.ru ' +
    'ya.ru 163.com 126.com sina.com sohu.com aliyun.com foxmail.com nate.com ukr.net i.ua email.cz centrum.cz atlas.cz post.cz ' +
    'abv.bg o2.pl onet.pl op.pl tlen.pl home.nl kpnmail.nl planet.nl xs4all.nl chello.nl free.fr sfr.fr neuf.fr bbox.fr tiscali.it ' +
    'tiscali.co.uk alice.it tin.it posta.it ntlworld.com virginmedia.com talktalk.net blueyonder.co.uk btopenworld.com telus.net ' +
    'shaw.ca bell.net videotron.ca iinet.net.au tpg.com.au xtra.co.nz slingshot.co.nz mail.de email.de posteo.de arcor.de ' +
    'yopmail.com online.de terra.com.ar aver.com earthling.net tmail.com ownmail.net homemail.com gmail.co.in usa.com post.com europe.com asia.com iname.com'
  ).split(' '),
);

/** Endings that do not exist, and what people want to write. */
export const ENDINGS: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries({
    com: 'con cmo ocm comm cim vom xom cpm coom comn copm cok ccom conm coml cop clm ckm cxom dom fom c0m vcom xcom comt comr cin colm coj',
    net: 'nett nte ent neet nety ney ner met nwt nrt nt nnet nedt',
    org: 'orgg ogr rog orh ofg oeg otg prg 0rg oorg orrg',
    edu: 'eud edi eduu',
    'co.uk': 'co.ku co.uuk co.ukk co.yk cou.k c.ouk',
  }).flatMap(([right, wrong]) => wrong.split(' ').map((one) => [one, right])),
);
