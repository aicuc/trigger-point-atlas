/**
 * Body regions, 6 classic biomechanical posture compensation chains,
 * and hot-search pain reverse-lookup shortcuts for GuanTong (观痛).
 */

export const REGIONS = [
  {
    id: 'head-neck',
    name: '头颈颌面',
    enName: 'Head, Neck & Jaw',
    short: '头颈',
    enShort: 'Head/Neck',
    color: '#00e5ff',
    cameraView: 'head',
  },
  {
    id: 'shoulder-back',
    name: '肩背胸廓',
    enName: 'Shoulder, Back & Thorax',
    short: '肩背',
    enShort: 'Shoulder/Back',
    color: '#38bdf8',
    cameraView: 'back',
  },
  {
    id: 'upper-limb',
    name: '上肢手腕',
    enName: 'Arm, Forearm & Hand',
    short: '上肢',
    enShort: 'Upper Limb',
    color: '#22d3ee',
    cameraView: 'hand',
  },
  {
    id: 'lumbar-pelvis',
    name: '腰腹骨盆',
    enName: 'Lumbar, Abdomen & Pelvis',
    short: '腰臀',
    enShort: 'Lumbar/Pelvis',
    color: '#a3e635',
    cameraView: 'lumbar',
  },
  {
    id: 'lower-limb',
    name: '下肢足踝',
    enName: 'Thigh, Knee, Calf & Foot',
    short: '下肢',
    enShort: 'Lower Limb',
    color: '#fb923c',
    cameraView: 'legs',
  },
];

export const POSTURE_CHAINS = [
  {
    id: 'upper-crossed',
    name: '上交叉综合征 · 圆肩驼背乌龟脖链',
    enName: 'Upper Crossed Syndrome Chain',
    subtitle: '胸小肌锁死肩胛前倾 → 上斜方肌/提肩胛肌被迫拉长过劳 → 枕下肌群代偿仰头看屏',
    enSubtitle: 'Tight Pec Minor tilts scapula anteriorly -> overworked Upper Traps & Levator -> Suboccipital hyperextension',
    hotTag: '#脖子痛千万别乱扳#',
    enHotTag: '#ForwardHeadPosture',
    pointCodes: ['TP14', 'TP03', 'TP04', 'TP01'],
    cameraView: 'upper',
    mechanism:
      '久坐探颈盯屏幕时，前侧胸小肌短缩将肩胛骨向前下方拽离胸廓；后侧上斜方肌与提肩胛肌处于“被拉长却仍需持续发力吊住肩膀”的离心过劳状态，最终逼迫颅底枕下肌群剧烈收缩维持视线水平，引发顽固肩颈僵痛与穿透眼眶头痛。切忌只揉后背——必须先松前胸胸小肌！',
    enMechanism:
      'Prolonged screen slouching shortens Pectoralis Minor anteriorly, dragging the scapula into anterior tilt. Upper Trapezius and Levator Scapulae suffer eccentric overload trying to suspend the shoulder girdle, forcing the Suboccipitals to hyperextend the skull to keep eyes level. Release Pec Minor in front BEFORE rubbing the upper back!',
    releaseOrder: '① 胸小肌靠门框球压 60s → ② 上斜方肌捏提松解 → ③ 枕下肌群花生球枕底静压 → ④ 收下巴 + 墙角扩胸激活中下斜方肌',
    enReleaseOrder: '1. Doorframe ball release on Pec Minor (60s) -> 2. Pincer release Upper Trap -> 3. Peanut ball suboccipital decompression -> 4. Chin-tucks & lower-trap W/Y activation',
  },
  {
    id: 'lower-crossed',
    name: '下交叉与久坐腰痛链 · 站起直不起腰',
    enName: 'Lower Crossed & Desk Low-Back Pain Chain',
    subtitle: '久坐髂腰肌短缩拽弯腰椎 → 腰方肌侧向锁死骨盆 → 胸腰竖脊肌僵成铁板',
    enSubtitle: 'Sitting shortens Iliopsoas -> Quadratus Lumborum splints pelvis -> Erector Spinae locks into spasm',
    hotTag: '#久坐臀肌失忆症#',
    enHotTag: '#SittingLowBackPain',
    pointCodes: ['TP28', 'TP27', 'TP26', 'TP31'],
    cameraView: 'lumbar',
    mechanism:
      '连续久坐 3 小时以上，髋屈肌核心「髂腰肌」处于极度缩短状态。当你猛然站起时，缩短的髂腰肌从腰椎前侧死死拽住 L1–L5，迫使后侧腰方肌与竖脊肌爆发保护性痉挛，同时臀肌被交互抑制（臀肌失忆症），表现为“站起前几步弯腰像老头、拼命捶后腰却越捶越痛”。',
    enMechanism:
      'Sitting for hours locks the Iliopsoas in a shortened state. Upon standing, it yanks anteriorly on L1–L5, triggering protective spasm in Quadratus Lumborum and Erector Spinae while reciprocally inhibiting the glutes ("gluteal amnesia"). Rubbing the lower back alone fails until the anterior hip flexors are released.',
    releaseOrder: '① 髂窝斜向轻柔呼吸松解髂腰肌 → ② 侧卧网球松解腰方肌与臀中肌 → ③ 臀桥唤醒臀大肌',
    enReleaseOrder: '1. Gentle breathing release of Iliacus inside ASIS + kneeling psoas stretch -> 2. Side-lying ball release on QL & Glute Medius -> 3. Glute bridges to reverse gluteal amnesia',
  },
  {
    id: 'pseudo-sciatica',
    name: '假性坐骨神经痛链 · 90%误以为腰突',
    enName: 'Pseudo-Sciatica Gluteal Referral Chain',
    subtitle: '臀小肌激痛点沿大腿外后侧一路闪电串痛至小腿外踝 + 梨状肌卡压坐骨神经通道',
    enSubtitle: 'Gluteus Minimus refers pain down lateral thigh/calf to ankle + Piriformis crowds sciatic notch',
    hotTag: '#年纪轻轻腰椎间盘突出#',
    enHotTag: '#SciaticaMimic',
    pointCodes: ['TP32', 'TP33', 'TP34', 'TP31'],
    cameraView: 'back',
    mechanism:
      'Travell & Simons 临床经典发现：大量被怀疑“腰椎间盘突出压迫坐骨神经”的腿麻腿痛，真正的激痛点其实藏在髋外侧深层的「臀小肌」与臀深层的「梨状肌」！臀小肌牵涉痛精准覆盖臀下、大腿外后侧、膝外侧直至腓骨外踝，与 L5/S1 根性痛高度重叠，诱因往往只是久坐翘二郎腿或后裤兜揣厚钱包。',
    enMechanism:
      'Travell & Simons demonstrated that Gluteus Minimus trigger points project severe, persistent pain down the posterolateral thigh, knee, and calf to the ankle—indistinguishable to patients from L5/S1 radiculopathy ("pseudo-sciatica")—often compounded by Piriformis tension from cross-legged sitting.',
    releaseOrder: '① 侧卧靠墙将筋膜球置于大转子上方滚压臀小肌 → ② 坐姿 4 字滚压梨状肌 → ③ 仰卧 4 字抱膝拉伸（若伴随脚尖抬不起或大小便异常请立即就医排查真腰突！）',
    enReleaseOrder: '1. Wall ball release above greater trochanter (Glute Minimus) -> 2. Figure-4 ball release on Piriformis -> 3. Supine figure-4 stretch (Seek urgent spine evaluation if progressive weakness or saddle numbness occurs!)',
  },
  {
    id: 'mouse-hand',
    name: '鼠标手与手指发麻链 · 颈胸腕三级卡压',
    enName: 'Thoracic Outlet & Desk Forearm Tingling Chain',
    subtitle: '前中斜角肌 + 胸小肌上游胸廓出口牵涉 + 旋前圆肌/腕伸肌群下游双重串麻',
    enSubtitle: 'Scalenes & Pec Minor upstream referral + Pronator Teres & Wrist Extensors downstream overload',
    hotTag: '#手麻不一定是颈椎病#',
    enHotTag: '#MouseArmTingling',
    pointCodes: ['TP05', 'TP14', 'TP24', 'TP23'],
    cameraView: 'front',
    mechanism:
      '悬空架肘握鼠标打字时，不仅前臂旋前圆肌与腕伸肌群持续等长收缩（引发肘外侧痛与大鱼际麻痛），上游颈侧「前中斜角肌」与胸前「胸小肌」更会同时向肩胛骨内侧缝（膏肓区）及桡侧/尺侧手指投射牵涉痛，形成经典的“双卡综合征（Double Crush）”。只贴手腕膏药往往无效！',
    enMechanism:
      'Hovering over a mouse and keyboard creates a classic upstream-downstream chain: Scalenes and Pectoralis Minor refer pain into the medial scapular border and down into the thumb/little finger, while Pronator Teres and Wrist Extensors mimic carpal tunnel and tennis elbow downstream.',
    releaseOrder: '① 指腹轻柔滑动松解锁骨上斜角肌外缘（避开动脉神经丛） → ② 胸小肌靠墙球压 → ③ 前臂旋前圆肌与腕伸肌群对侧拇指按压拨筋',
    enReleaseOrder: '1. Gentle fingertip glide on lateral Scalenes -> 2. Pec Minor ball release -> 3. Pin-and-stretch Pronator Teres & Wrist Extensors',
  },
  {
    id: 'tech-migraine',
    name: '低头族偏头痛与眼眶痛链 · 头痛医颈肩',
    enName: 'Tech-Neck Migraine & Orbital Headache Chain',
    subtitle: '胸锁乳突肌 + 上斜方肌 + 枕下肌群 + 颞肌联合向太阳穴、眉弓与眼眶深处投射跳痛',
    enNameShort: 'Tech-Neck Migraine',
    enSubtitle: 'SCM, Upper Trap, Suboccipitals & Temporalis converge onto temple, brow ridge & retro-orbital pain',
    hotTag: '#偏头痛居然是肩膀引起的#',
    enHotTag: '# CervicogenicHeadache',
    pointCodes: ['TP02', 'TP03', 'TP01', 'TP07'],
    cameraView: 'head',
    mechanism:
      '吃止痛药反复发作的“偏头痛/眼眶胀痛”，高达 70% 属于肌源性牵涉头痛：上斜方肌打出经典的「问号形牵涉轨迹」直击太阳穴；胸锁乳突肌向眉弓、前额与耳深部放射并伴随头晕恶心；枕下肌群像钢钉从后脑刺向眼球后方；紧咬牙关加班还会激活颞肌锁紧两侧太阳穴。',
    enMechanism:
      'Up to 70% of tension and cervicogenic "migraines" originate in neck-jaw myofascial knots: Upper Trapezius fires a question-mark arc straight to the temple; SCM projects to the brow ridge and deep ear with dizziness; Suboccipitals pierce behind the eye; clenching activates Temporalis.',
    releaseOrder: '① 微侧头捏起胸锁乳突肌浅表肌腹轻捏（严禁压颈动脉搏动处！） → ② 上斜方肌肩井区捏提 → ③ 花生球枕骨下缘静压呼吸 90s',
    enReleaseOrder: '1. Gentle pincer grasp on lifted SCM belly (NEVER press carotid pulse!) -> 2. Upper Trap pincer release -> 3. 90s suboccipital peanut-ball decompression',
  },
  {
    id: 'runner-knee-heel',
    name: '跑者膝与足底晨痛链 · 膝痛医臀大腿、跟痛医小腿',
    enName: 'Runner Knee & Morning Heel-Pain Chain',
    subtitle: '阔筋膜张肌/股外侧肌拽偏髌骨轨迹 → 股直肌投射膝前痛 → 比目鱼肌制造“假足底筋膜炎”',
    enSubtitle: 'TFL & Vastus Lateralis pull patella laterally -> Rectus Femoris refers to kneecap -> Soleus drives heel pain',
    hotTag: '#膝盖痛千万别只揉膝盖#',
    enHotTag: '#RunnerKneeHeelChain',
    pointCodes: ['TP34', 'TP36', 'TP35', 'TP42'],
    cameraView: 'legs',
    mechanism:
      '上下楼梯膝盖前侧/外侧刺痛、晨起下床第一步脚后跟像踩钉子，痛点都在关节与足底，但真凶全在上游肌腹！股直肌与股外侧肌的激痛点死死锁住髌骨滑动轨迹并把痛感投射在膝盖骨正前方；而小腿深层「比目鱼肌」更是足跟底痛的头号隐形元凶，盲目踩指压板踩脚后跟反而加重筋膜微撕裂！',
    enMechanism:
      'Kneecap pain on stairs and sharp morning heel pain rarely originate where they hurt: Rectus Femoris and Vastus Lateralis project pain directly over the patella, while deep Soleus knots in the mid-calf refer piercing pain into the plantar heel pad ("pseudo-plantar fasciitis").',
    releaseOrder: '① 泡沫轴分段慢滚股直肌与股外侧肌（避开髂胫束骨突死碾） → ② 屈膝位筋膜球深压小腿中下段比目鱼肌 → ③ 扶墙屈膝踝背屈拉伸比目鱼肌',
    enReleaseOrder: '1. Slow segmental quad/TFL release above knee -> 2. Bent-knee ball compression on lower-mid Soleus -> 3. Bent-knee wall ankle dorsiflexion stretch',
  },
];

export const HOT_PAIN_SHORTCUTS = [
  { id: 'temple', label: '太阳穴偏头痛', enLabel: 'Temple Headache', query: '太阳穴', primaryCode: 'TP03' },
  { id: 'gaohuang', label: '肩胛缝膏肓痛', enLabel: 'Inner Scapula Ache', query: '膏肓', primaryCode: 'TP05' },
  { id: 'sciatica', label: '屁股串腿麻(假腰突)', enLabel: 'Sciatica-Like Leg Pain', query: '假性坐骨神经痛', primaryCode: 'TP32' },
  { id: 'lowback', label: '久坐起身直不起腰', enLabel: 'Stiff Low Back Standing', query: '直不起腰', primaryCode: 'TP28' },
  { id: 'frontshoulder', label: '肩前深痛扣不上背扣', enLabel: 'Anterior Shoulder Pain', query: '肩前痛', primaryCode: 'TP10' },
  { id: 'numbhand', label: '鼠标手腕与手指发麻', enLabel: 'Hand & Finger Tingling', query: '手指发麻', primaryCode: 'TP14' },
  { id: 'kneestairs', label: '下楼梯膝盖正前痛', enLabel: 'Anterior Knee on Stairs', query: '下楼梯膝盖', primaryCode: 'TP35' },
  { id: 'heel', label: '晨起下床脚后跟刺痛', enLabel: 'Morning Plantar Heel Pain', query: '脚后跟刺痛', primaryCode: 'TP42' },
  { id: 'stiffneck', label: '落枕脖子转不动', enLabel: 'Stiff Neck / Torticollis', query: '落枕', primaryCode: 'TP04' },
  { id: 'toothache', label: '查不出虫牙的大牙痛', enLabel: 'Mystery Molar Toothache', query: '大牙痛', primaryCode: 'TP06' },
];
