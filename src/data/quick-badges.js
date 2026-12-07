/**
 * Ultra-concise scannable clinical micro-badges (zh + en) for all 44 trigger points
 * (`painChip`, `rulerChip`, `releaseChip`, `warnChip`) + 3D Anatomical Forbidden
 * Neurovascular Danger Zones for tactile 3D Fascia Ball Release hazard detection.
 */

export const QUICK_BADGES = {
  TP01: {
    painChip: '眼眶穿透痛', enPainChip: 'Retro-Orbital',
    rulerChip: '枕骨下缘凹陷中点', enRulerChip: 'Suboccipital Groove',
    releaseChip: '花生球枕底静压 90s', enReleaseChip: 'Peanut Ball 90s Hold',
    warnChip: '避开椎动脉 · 严禁扳脖', enWarnChip: 'Vertebral Artery · No Thrusts',
  },
  TP02: {
    painChip: '眉弓前额晕痛', enPainChip: 'Brow & Dizziness',
    rulerChip: '耳后↔胸骨斜索中段', enRulerChip: 'Mid-SCM Rope Belly',
    releaseChip: '拇食指拎起轻捏 45s', enReleaseChip: 'Pincer-Lift Only 45s',
    warnChip: '严禁深压颈动脉窦搏动!', enWarnChip: 'Carotid Sinus · Never Press In!',
  },
  TP03: {
    painChip: '太阳穴偏头痛', enPainChip: 'Temple Headache',
    rulerChip: 'C7大椎↔肩峰正中点', enRulerChip: 'C7 ↔ Acromion Midpoint',
    releaseChip: '虎口捏提 / 门框压球 60s', enReleaseChip: 'Doorframe Ball / Pinch 60s',
    warnChip: '锁骨下沉型勿暴力猛拉', enWarnChip: 'Avoid Aggressive Neck Yank',
  },
  TP04: {
    painChip: '落枕肩胛上角痛', enPainChip: 'Stiff Neck Lock',
    rulerChip: '肩胛骨内上角附着处', enRulerChip: 'Superior Scapular Angle',
    releaseChip: '靠墙网球压 60s + 闻腋下', enReleaseChip: 'Wall Ball 60s + Armpit Tilt',
    warnChip: '急性落枕严禁暴力咔嚓扳', enWarnChip: 'No High-Velocity Cracking',
  },
  TP05: {
    painChip: '肩胛缝膏肓痛', enPainChip: 'Inner Scapula Ache',
    rulerChip: '锁骨上窝 · 乳突肌后沟', enRulerChip: 'Behind SCM Above Clavicle',
    releaseChip: '指腹 3/10 极轻滑推 45s', enReleaseChip: 'Feather Fingertip Glide 45s',
    warnChip: '臂丛神经通道 · 禁筋膜枪!', enWarnChip: 'Brachial Plexus · No Gun/Ball!',
  },
  TP06: {
    painChip: '不明后槽牙痛', enPainChip: 'Molar Toothache',
    rulerChip: '颧弓↔下颌角咬牙鼓包', enRulerChip: 'Cheek Clench Bulge',
    releaseChip: '微张口指腹画圈揉 60s', enReleaseChip: 'Jaw-Parted Circles 60s',
    warnChip: '左颌痛伴胸闷排查心绞痛', enWarnChip: 'Left Jaw + Chest Pain = ER',
  },
  TP07: {
    painChip: '太阳穴与上门牙痛', enPainChip: 'Temple & Upper Teeth',
    rulerChip: '太阳穴至耳上扇形窝', enRulerChip: 'Temporal Fossa Fan',
    releaseChip: '四指扇形推揉 + 微张口 60s', enReleaseChip: '4-Finger Temple Glide 60s',
    warnChip: '50+搏动痛排查颞动脉炎', enWarnChip: '50+ New Temple Pain: Check GCA',
  },
  TP08: {
    painChip: '头顶百会闷压痛', enPainChip: 'Crown Vertex Ache',
    rulerChip: '耳后下方颈外侧小三角', enRulerChip: 'Upper Posterolateral Triangle',
    releaseChip: '墙角单球点压 45s + 收下巴', enReleaseChip: 'Corner Ball Press 45s',
    warnChip: '突发霹雳剧痛发热立即急诊', enWarnChip: 'Thunderclap Headache = ER',
  },
  TP09: {
    painChip: '抬手卡痛侧肩深痛', enPainChip: 'Mid-Deltoid Arc',
    rulerChip: '肩胛冈横骨梁正上方槽', enRulerChip: 'Fossa Above Scapular Spine',
    releaseChip: '手搭腹靠墙滚冈上窝 60s', enReleaseChip: 'Wall Ball Above Spine 60s',
    warnChip: '完全抬不起手排查肌腱撕裂', enWarnChip: 'Drop-Arm Sign: Check Cuff Tear',
  },
  TP10: {
    painChip: '前肩剧痛扣背扣痛', enPainChip: 'Deep Front Shoulder',
    rulerChip: '肩胛冈下方三角骨面中央', enRulerChip: 'Center Below Scapular Spine',
    releaseChip: '抱对侧肩靠墙网球滚 60s', enReleaseChip: 'Hug-Shoulder Wall Ball 60s',
    warnChip: '勿死抠前肩痛点 · 松后背!', enWarnChip: 'Don’t Dig Front Tendon!',
  },
  TP11: {
    painChip: '后肩硬币刺痛指麻', enPainChip: 'Posterior Shoulder Spot',
    rulerChip: '腋后纹上方 2 指肩胛外缘', enRulerChip: '2 Fingers Above Back Armpit',
    releaseChip: '45° 斜靠墙压球内外旋 60s', enReleaseChip: '45° Wall Ball + Rotation 60s',
    warnChip: '紧邻四边孔腋神经勿重压', enWarnChip: 'Quadrangular Axillary Nerve',
  },
  TP12: {
    painChip: '冻结肩与腕背表带痛', enPainChip: 'Frozen Shoulder & Wrist',
    rulerChip: '腋窝后壁贴肋探向肩胛前', enRulerChip: 'Posterior Axilla -> Scapula',
    releaseChip: '四指贴腋后壁轻压外旋 10次', enReleaseChip: 'Flat-Finger Back-Wall Press',
    warnChip: '严禁捅腋窝中央动脉神经束!', enWarnChip: 'Never Poke Center Axilla!',
  },
  TP13: {
    painChip: '胸闷隐痛肩前内扣', enPainChip: 'Chest & Front Shoulder',
    rulerChip: '锁骨下外侧至腋前褶肌束', enRulerChip: 'Below Clavicle / Front Fold',
    releaseChip: '门框压球 60s + 90°扩胸', enReleaseChip: 'Doorframe Ball 60s + Stretch',
    warnChip: '左胸闷伴冷汗气短立即急诊!', enWarnChip: 'Chest Pain + Sweating = ER!',
  },
  TP14: {
    painChip: '圆肩无名指小指麻', enPainChip: 'Ulnar Finger Tingling',
    rulerChip: '锁骨外下喙突内下 2 横指', enRulerChip: '2 Fingers Inside Coracoid',
    releaseChip: '门框压球 + 手臂贴墙上滑', enReleaseChip: 'Doorframe Ball + Wall Slide',
    warnChip: '手臂发白麻电立即移开减轻', enWarnChip: 'Neurovascular Tunnel Deep',
  },
  TP15: {
    painChip: '肩胛缝浅酸动肩响', enPainChip: 'Interscapular Snap',
    rulerChip: '胸椎棘突↔肩胛内缘肌带', enRulerChip: 'Spine ↔ Medial Scapula',
    releaseChip: '先松胸小肌 + W字夹背强化', enReleaseChip: 'Release Pec First + W-Rows',
    warnChip: '被拉长受害肌 · 勿暴力重锤', enWarnChip: 'Locked-Long · Don’t Over-Smash',
  },
  TP16: {
    painChip: '跑步侧肋岔气刺痛', enPainChip: 'Side-Stitch Rib Pain',
    rulerChip: '腋中线第 5–6 肋骨锯齿面', enRulerChip: 'Mid-Axillary 5th–6th Ribs',
    releaseChip: '温热指腹顺肋推揉 + 深呼吸', enReleaseChip: 'Flat-Finger Rib Glide 45s',
    warnChip: '禁硬球砸肋骨 · 水泡查疱疹', enWarnChip: 'No Hard Ball on Bare Ribs',
  },
  TP17: {
    painChip: '肩胛下角顽固钝痛', enPainChip: 'Inferior Scapula Ache',
    rulerChip: '腋窝后下方厚实肌卷外缘', enRulerChip: 'Thick Posterior Axilla Roll',
    releaseChip: '泡沫轴滚腋后下 + 门框沉臀', enReleaseChip: 'Foam Roll Lat + Door Sink',
    warnChip: '右背餐后绞痛排查胆囊疾病', enWarnChip: 'Post-Meal Right Pain: Gallbladder',
  },
  TP18: {
    painChip: '背心灼痛连脖子根', enPainChip: 'Burning Mid-Back',
    rulerChip: '肩胛下角内侧↔胸椎斜带', enRulerChip: 'Lower Scapula ↔ T6–T10',
    releaseChip: '网球滚脊旁 45s + Y字上举', enReleaseChip: 'Wall Ball 45s + Y-Raises',
    warnChip: '严禁单球直接硬碾脊柱棘突!', enWarnChip: 'Never Roll Over Bony Spine!',
  },
  TP19: {
    painChip: '肩头帽状举臂酸痛', enPainChip: 'Local Shoulder Cap',
    rulerChip: '肩峰外缘正下方 3 横指', enRulerChip: '3 Fingers Below Acromion',
    releaseChip: '靠墙网球滚前中后束 45s', enReleaseChip: 'Wall Ball 3-Head Roll 45s',
    warnChip: '红肿发热或摔伤畸形勿揉搓', enWarnChip: 'No Massage on Acute Trauma',
  },
  TP20: {
    painChip: '肩前浅痛与肘窝酸', enPainChip: 'Front Shoulder & Elbow',
    rulerChip: '上臂前侧二头肌腹中下段', enRulerChip: 'Mid-Distal Biceps Belly',
    releaseChip: '钳捏肌腹 60s + 扶墙后展', enReleaseChip: 'Pincer Knead 60s + Stretch',
    warnChip: '避开上臂正内侧肱动脉神经沟', enWarnChip: 'Avoid Medial Brachial Artery',
  },
  TP21: {
    painChip: '手肘尖撑桌后侧痛', enPainChip: 'Back Elbow Tip Ache',
    rulerChip: '尺骨鹰嘴肘尖上方 4 横指', enRulerChip: '4 Fingers Above Elbow Tip',
    releaseChip: '桌面压球屈伸肘 12 次', enReleaseChip: 'Desk Ball Pin & Bend ×12',
    warnChip: '严禁碾压肘内后尺神经麻筋!', enWarnChip: 'Stay Off Ulnar Funny-Bone!',
  },
  TP22: {
    painChip: '虎口酸无力拧瓶盖', enPainChip: 'Thumb-Web Weakness',
    rulerChip: '肘横纹外下 2 指（手三里）', enRulerChip: '2 Fingers Below Outer Elbow',
    releaseChip: '钳捏手三里 + 旋腕 15 次', enReleaseChip: 'Pincer Belly + Rotate ×15',
    warnChip: '虎口针刺麻电感请减轻指压', enWarnChip: 'Avoid Superficial Radial Nerve',
  },
  TP23: {
    painChip: '网球肘与鼠标腕背痛', enPainChip: 'Tennis Elbow & Wrist',
    rulerChip: '肘外侧骨尖往腕移 3 横指', enRulerChip: '3 Fingers Distal to Epicondyle',
    releaseChip: '拇指压肌腹 + 握拳屈腕 12次', enReleaseChip: 'Thumb Pin + Wrist Flex ×12',
    warnChip: '勿刮肘外侧发炎骨尖 · 松肌腹', enWarnChip: 'Don’t Scrape Bony Epicondyle',
  },
  TP24: {
    painChip: '腕掌大鱼际麻(伪腕管)', enPainChip: 'Carpal Tunnel Mimic',
    rulerChip: '肘内侧骨突斜下 2 横指', enRulerChip: '2 Fingers Below Inner Elbow',
    releaseChip: '按压结节 + 翻掌朝天 12 次', enReleaseChip: 'Pin Belly + Supinate ×12',
    warnChip: '正中神经穿行 · 触电感即停!', enWarnChip: 'Median Nerve · Stop on Zap!',
  },
  TP25: {
    painChip: '刷手机大拇指根痛', enPainChip: 'Texting Thumb Base',
    rulerChip: '第1、2掌骨间虎口厚肉蹼', enRulerChip: 'Thumb-Index Web (LI4)',
    releaseChip: '前后对捏虎口 30s + 张五指', enReleaseChip: 'Web Pincer 30s + Spread ×10',
    warnChip: '大鱼际塌陷萎缩查真腕管症', enWarnChip: 'Thenar Atrophy = True CTS',
  },
  TP26: {
    painChip: '腰僵向下串到屁股', enPainChip: 'Buttock-Referred Back',
    rulerChip: 'T12–L2 脊骨旁开 2–3 横指', enRulerChip: '2–3 Fingers Beside T12–L2',
    releaseChip: '双联花生球跨脊滚压 60s', enReleaseChip: 'Spine-Straddle Peanut 60s',
    warnChip: '禁硬轴悬空顶折下腰椎过伸!', enWarnChip: 'Never Hyperextend Bare L-Spine',
  },
  TP27: {
    painChip: '翻身咳嗽腰骶剧痛', enPainChip: 'Flip/Cough SIJ Pain',
    rulerChip: '第12肋↔胯骨顶之间竖脊外', enRulerChip: 'Between 12th Rib & Pelvis',
    releaseChip: '45° 侧靠软网球静压 + 侧屈', enReleaseChip: '45° Soft Ball Hold + Sidebend',
    warnChip: '12肋内紧贴肾脏 · 血尿急诊!', enWarnChip: 'Kidney Deep · No Hard Slam!',
  },
  TP28: {
    painChip: '久坐起身直不起腰', enPainChip: 'Stiff Standing Low-Back',
    rulerChip: '髂前上棘骨尖内侧骨盆壁', enRulerChip: 'Inside Front Hip Bone (ASIS)',
    releaseChip: '单膝跪姿收臀弓步拉伸 40s', enReleaseChip: 'Half-Kneeling Glute Lunge 40s',
    warnChip: '严禁硬球深压肚脐旁腹主动脉!', enWarnChip: 'Abdominal Aorta · No Belly Ball!',
  },
  TP29: {
    painChip: '横带腰痛/伪胃痛经', enPainChip: 'Belt Back / GI Mimic',
    rulerChip: '肋弓交角与脐旁腹直肌外缘', enRulerChip: 'Outer Edge of Rectus Sheath',
    releaseChip: '餐后2h俯卧狮身呼吸伸展 45s', enReleaseChip: 'Sphinx Belly Breath Stretch 45s',
    warnChip: '发热呕吐板状腹立即急诊排查!', enWarnChip: 'Fever / Rebound Belly = ER!',
  },
  TP30: {
    painChip: '坐硬椅尾椎骨刺痛', enPainChip: 'Tailbone Sitting Ache',
    rulerChip: '骶尾骨侧缘与坐骨结节上方', enRulerChip: 'Beside Sacrum Above Sit-Bone',
    releaseChip: '靠墙网球滚臀垫 60s + 抱膝', enReleaseChip: 'Wall Ball Glute 60s + Hug Knee',
    warnChip: '会阴麻木大小便异常急诊马尾!', enWarnChip: 'Saddle Numbness = ER Immediately!',
  },
  TP31: {
    painChip: '腰带下腰眼痛走路痛', enPainChip: 'Beltline Lumbago',
    rulerChip: '后腰酒窝顺胯骨外下 2 横指', enRulerChip: '2 Fingers Below Back Pelvic Rim',
    releaseChip: '45° 靠墙压球 60s + 蚌式开合', enReleaseChip: 'Wall Ball 60s + Clamshells',
    warnChip: '勿压髂后上棘骨尖 · 跛行拍片', enWarnChip: 'Stay Off Bony PSIS Prominence',
  },
  TP32: {
    painChip: '大腿小腿串痛(假腰突)', enPainChip: 'Pseudo-Sciatica Leg',
    rulerChip: '裤缝正侧 · 胯顶↔大转子中点', enRulerChip: 'Midway Hip Crest ↔ Trochanter',
    releaseChip: '侧靠墙压网球 60s + 交叉顶胯', enReleaseChip: 'Side Wall Ball 60s + Stretch',
    warnChip: '勾脚无力足下垂查真腰突神经!', enWarnChip: 'Foot-Drop Weakness = True Disc!',
  },
  TP33: {
    painChip: '久坐臀深麻痛串后腿', enPainChip: 'Deep Buttock Sciatica',
    rulerChip: '尾骨旁↔大转子连线正中央', enRulerChip: 'Midpoint Sacrum ↔ Trochanter',
    releaseChip: '仰卧 4 字抱膝拉伸 45s × 2', enReleaseChip: 'Supine Figure-4 Stretch 45s×2',
    warnChip: '严禁全身坐硬球砸臀中坐骨神经!', enWarnChip: 'Sciatic Nerve · No Hard Sitting!',
  },
  TP34: {
    painChip: '大转子侧胯与外腿紧', enPainChip: 'Outer Hip & IT-Band',
    rulerChip: '前裤兜口 · 髂前上棘外下2指', enRulerChip: 'Front Pocket Below-Outer ASIS',
    releaseChip: '45° 俯卧压前兜肌腹屈膝 45s', enReleaseChip: '45° Pocket Ball + Knee Bend',
    warnChip: '勿硬碾大转子骨突防磨出滑囊炎', enWarnChip: 'Don’t Grind Bony Trochanter',
  },
  TP35: {
    painChip: '下楼梯膝盖正前刺痛', enPainChip: 'Kneecap Pain on Stairs',
    rulerChip: '大腿正前上 1/3 髋褶下4指', enRulerChip: 'Upper-Third Anterior Thigh',
    releaseChip: '泡沫轴停大腿上段折小腿×10', enReleaseChip: 'Upper-Quad Roll + Bend ×10',
    warnChip: '膝肿胀积液卡锁排查半月板韧带', enWarnChip: 'Swollen Locked Knee = MRI',
  },
  TP36: {
    painChip: '跑步膝盖外侧针扎痛', enPainChip: 'Runner’s Outer Knee',
    rulerChip: '大腿前外 45° 肌腹(梁丘至髋)', enRulerChip: '45° Anterolateral Quad Belly',
    releaseChip: '45° 斜俯卧滚髂胫束前侧肌腹', enReleaseChip: '45° Roll Anterior to IT-Band',
    warnChip: '停在膝上 · 勿压膝外侧与腓骨头', enWarnChip: 'Stop Above Lateral Knee Joint',
  },
  TP37: {
    painChip: '膝内深痛走路打软腿', enPainChip: 'Buckling Inner Knee',
    rulerChip: '膝盖内上方 3 指水滴肌(血海)', enRulerChip: 'Teardrop 3 Fingers Above Knee',
    releaseChip: '拇指揉水滴肌 + 靠墙夹球静蹲', enReleaseChip: 'Knead VMO + Wall-Sit Squeeze',
    warnChip: '避开大腿正内深层收肌管血管', enWarnChip: 'Avoid Deep Inner Adductor Canal',
  },
  TP38: {
    painChip: '膝后腿弯扯痛坐骨痛', enPainChip: 'Back-of-Knee Crease',
    rulerChip: '大腿正后中段（椅沿压迫处）', enRulerChip: 'Mid-Posterior Thigh Belly',
    releaseChip: '坐桌沿大腿垫球动态伸腿×10', enReleaseChip: 'Seated Ball Pin & Kick ×10',
    warnChip: '绝对禁压膝后腘窝动静脉神经!', enWarnChip: 'NEVER Press Behind Knee Crease!',
  },
  TP39: {
    painChip: '脚腕前痛与大趾背痛', enPainChip: 'Front Ankle & Big Toe',
    rulerChip: '迎面胫骨棱外侧 1 指肉槽', enRulerChip: '1 Finger Outside Shin Crest',
    releaseChip: '顺胫骨外肉槽推揉 60s + 绷脚', enReleaseChip: 'Outer-Shin Glide 60s + Point',
    warnChip: '大趾突发红肿剧痛先验尿酸痛风', enWarnChip: 'Red Swollen Toe: Rule Out Gout',
  },
  TP40: {
    painChip: '外脚踝痛习惯性崴脚', enPainChip: 'Outer Ankle Sprain Mimic',
    rulerChip: '膝下腓骨头下方 3–6 指正外侧', enRulerChip: '3–6 Fingers Below Fibular Head',
    releaseChip: '滚小腿外中段 + 弹力带足外翻', enReleaseChip: 'Mid-Outer Roll + Band Eversion',
    warnChip: '严禁压腓骨小头腓总神经防足下垂!', enWarnChip: 'Fibular Head Nerve = Foot Drop!',
  },
  TP41: {
    painChip: '半夜小腿抽筋足弓痛', enPainChip: 'Night Cramps & Arch',
    rulerChip: '小腿肚上方内外侧鱼腹鼓包', enRulerChip: 'Upper Calf Diamond Bellies',
    releaseChip: '泡沫轴滚上小腿 + 直膝蹬墙拉', enReleaseChip: 'Upper Calf Roll + Straight Stretch',
    warnChip: '单侧腿肿红热严禁按摩(防血栓DVT)!', enWarnChip: 'Swollen Hot Calf = DVT ER! No Rub!',
  },
  TP42: {
    painChip: '晨起下床脚后跟刺痛', enPainChip: 'Morning Plantar Heel',
    rulerChip: '小腿中下 1/3 承山下方深层', enRulerChip: 'Lower-Mid Calf Below Gastroc',
    releaseChip: '4字盘腿深按中下腿 + 屈膝蹬墙', enReleaseChip: 'Bent-Knee Press + Bent Wall Stretch',
    warnChip: '单侧肿热排查深静脉血栓禁揉!', enWarnChip: 'Unilateral Hot Swelling = DVT ER!',
  },
  TP43: {
    painChip: '跟腱深痛扁平足底痛', enPainChip: 'Achilles & Flat-Arch',
    rulerChip: '小腿内侧胫骨后缘骨缝深处', enRulerChip: 'Deep Behind Inner Shin Bone',
    releaseChip: '贴胫骨后缝按压 + 翻脚腕×12', enReleaseChip: 'Pin Behind Tibia + Invert ×12',
    warnChip: '骨面定点敲击剧痛排查疲劳骨折', enWarnChip: 'Focal Bone Hop Pain = Stress Fx',
  },
  TP44: {
    painChip: '赤脚足底心火辣刺痛', enPainChip: 'Sharp Central Sole',
    rulerChip: '足跟肉垫前 2 横指足弓软心', enRulerChip: 'Soft Arch 2 Fingers Ahead of Heel',
    releaseChip: '先松比目鱼肌 + 坐姿轻滚足弓', enReleaseChip: 'Release Soleus + Seated Arch Roll',
    warnChip: '禁踩尖指压板 · 糖尿病禁硬物滚脚', enWarnChip: 'No Spiky Mats / Diabetic Ulcer Risk',
  },
};

/**
 * 8 Canonical 3D Neurovascular Forbidden Zones on the MakeHuman mesh (`y=0..7.91`).
 * Used by the interactive 3D Fascia Ball Release tool to trigger real-time hazard alerts!
 */
export const ANATOMICAL_DANGER_ZONES = [
  {
    id: 'carotid-sinus',
    name: '颈动脉窦与颈总动脉',
    enName: 'Carotid Sinus & Common Carotid Artery',
    pos: [0.16, 6.84, 0.14],
    bilateral: true,
    radius: 0.14,
  },
  {
    id: 'brachial-plexus',
    name: '锁骨上臂丛神经与锁骨下动脉',
    enName: 'Brachial Plexus & Subclavian Artery',
    pos: [0.30, 6.66, 0.08],
    bilateral: true,
    radius: 0.14,
  },
  {
    id: 'axillary-bundle',
    name: '腋窝中央血管神经束',
    enName: 'Axillary Artery & Nerve Bundle',
    pos: [0.74, 6.18, 0.02],
    bilateral: true,
    radius: 0.15,
  },
  {
    id: 'ulnar-groove',
    name: '肘后内侧尺神经沟（麻筋）',
    enName: 'Cubital Tunnel Ulnar Nerve',
    pos: [1.16, 5.51, -0.08],
    bilateral: true,
    radius: 0.13,
  },
  {
    id: 'abdominal-aorta',
    name: '脐周腹主动脉与腹腔脏器',
    enName: 'Abdominal Aorta & Viscera',
    pos: [0.0, 5.20, 0.35],
    bilateral: false,
    radius: 0.23,
  },
  {
    id: 'popliteal-fossa',
    name: '膝后腘窝动静脉与胫神经',
    enName: 'Popliteal Vessels & Tibial Nerve',
    pos: [0.45, 3.02, -0.24],
    bilateral: true,
    radius: 0.17,
  },
  {
    id: 'peroneal-nerve',
    name: '腓骨小头腓总神经浅表区',
    enName: 'Fibular Head Common Peroneal Nerve',
    pos: [0.65, 2.79, 0.04],
    bilateral: true,
    radius: 0.135,
  },
];

/**
 * Checks whether a 3D surface point `[x, y, z]` enters an anatomical neurovascular forbidden zone.
 */
export function detectDangerZone(inputPos) {
  const x = Array.isArray(inputPos) ? inputPos[0] : Number(inputPos?.x || 0);
  const y = Array.isArray(inputPos) ? inputPos[1] : Number(inputPos?.y || 0);
  const z = Array.isArray(inputPos) ? inputPos[2] : Number(inputPos?.z || 0);
  const ax = Math.abs(x);

  for (const dz of ANATOMICAL_DANGER_ZONES) {
    const tx = dz.bilateral ? ax : x;
    const dx = tx - dz.pos[0];
    const dy = y - dz.pos[1];
    const dzz = z - dz.pos[2];
    const dist = Math.sqrt(dx * dx + dy * dy + dzz * dzz);
    if (dist <= dz.radius) {
      return {
        zone: dz,
        distance: Number(dist.toFixed(3)),
      };
    }
  }
  return null;
}
