'use strict'

const CartonLanguages = (() => {
  const languagePreferenceName = 'lttlin.FoldCarton.lang.v1'
  const messages = {
    en: {
      language: 'Language', auto: 'Auto', bench: 'Packaging bench',
      title: 'Measure twice. Fold once.',
      intro: 'A tuck-in lid, four side panels and a glue tab. Cut on solid lines and fold on blue dashes.',
      paper: 'Sheet', letter: 'US Letter', net: 'Flat net', preview: 'Carton net preview',
      unit: 'mm', sizes: 'Box dimensions (mm)', original: 'Original dimensions (mm)',
      w: 'Width', d: 'Depth', h: 'Height',
      orientation: 'Orientation', landscape: 'Landscape', portrait: 'Portrait',
      horizontal: 'Width (mm)', vertical: 'Height (mm)',
      margins: 'Margins of 8 mm on each side and 14 mm at the top and bottom are included.',
      left: '{n} left', short: '{n} short', exact: 'Exact fit',
      fits: 'Fits on {paper} · {direction}', overflow: 'Too large for {paper} · {direction}',
      better: 'Use {direction}', room: 'More room in the other orientation.',
      change: 'The other orientation fits at full size.',
      neither: 'Too large in both orientations',
      suggest: '{direction} · Maximum scale ≈ {percent}. Box ≈ {box}.',
      apply: 'Apply reduction', restore: 'Restore original size',
      scaled: 'Scale ≈ {percent} · Box ≈ {box}. Editing the size or sheet resets the scale.',
      invalid: 'Check the box dimensions',
      range: '{field} must be between {min} and {max} mm in 0.1 mm steps.',
      download: 'Download SVG',
      print: 'Match the paper size and orientation. Print at 100% with “Fit to page” off. Check the 20 mm line with a ruler first.',
      note: 'For thin paper mockups · no allowance for board thickness',
      privacy: 'All processing stays in this browser.',
    },
    'zh-Hans': {
      language: '语言', auto: '自动', bench: '纸盒工作台',
      title: '量两次，折一次',
      intro: '一片插舌、四面侧板和粘贴边。沿实线裁切，沿蓝色虚线折叠。',
      paper: '纸张', letter: '美式信纸', net: '展开尺寸', preview: '纸盒展开图预览',
      unit: '毫米', sizes: '纸盒尺寸（毫米）', original: '原始尺寸（毫米）',
      w: '宽度', d: '深度', h: '高度',
      orientation: '纸张方向', landscape: '横向', portrait: '纵向',
      horizontal: '宽（毫米）', vertical: '高（毫米）',
      margins: '已扣除左右各 8 毫米、上下各 14 毫米的留白。',
      left: '余 {n}', short: '差 {n}', exact: '刚好',
      fits: '{paper} · {direction}可放下', overflow: '{paper} · {direction}放不下',
      better: '改用{direction}', room: '换个方向余量更大。',
      change: '换个方向即可保留原尺寸。',
      neither: '横向和纵向都放不下',
      suggest: '{direction}最大比例约为 {percent}，缩小后纸盒约为 {box}。',
      apply: '应用等比例缩小', restore: '恢复原尺寸',
      scaled: '已缩至约 {percent}，纸盒约为 {box}。修改尺寸或纸张会恢复原比例。',
      invalid: '请检查纸盒尺寸',
      range: '{field}请输入 {min} 至 {max} 毫米，最小步长为 0.1 毫米。',
      download: '下载 SVG',
      print: '选择相同的纸张和方向，按 100% 实际大小打印，关闭“适应页面”。裁切前先用尺量一下 20 毫米校准线。',
      note: '适合薄纸打样，未预留纸板厚度',
      privacy: '所有数据仅在本机浏览器中处理。',
    },
    'zh-Hant': {
      language: '語言', auto: '自動', bench: '紙盒工作臺',
      title: '量兩次，摺一次',
      intro: '一片插舌、四面側板和黏貼邊。沿實線裁切，沿藍色虛線摺疊。',
      paper: '紙張', letter: '美式信紙', net: '展開尺寸', preview: '紙盒展開圖預覽',
      unit: '毫米', sizes: '紙盒尺寸（毫米）', original: '原始尺寸（毫米）',
      w: '寬度', d: '深度', h: '高度',
      orientation: '紙張方向', landscape: '橫向', portrait: '直向',
      horizontal: '寬（毫米）', vertical: '高（毫米）',
      margins: '已扣除左右各 8 毫米、上下各 14 毫米的留白。',
      left: '剩 {n}', short: '差 {n}', exact: '剛好',
      fits: '{paper} · {direction}放得下', overflow: '{paper} · {direction}放不下',
      better: '改用{direction}', room: '換個方向可以多留一些空間。',
      change: '換個方向就能保留原尺寸。',
      neither: '橫向和直向都放不下',
      suggest: '{direction}最大比例約為 {percent}，縮小後紙盒約為 {box}。',
      apply: '套用等比例縮小', restore: '還原尺寸',
      scaled: '已縮至約 {percent}，紙盒約為 {box}。修改尺寸或紙張會還原比例。',
      invalid: '請檢查紙盒尺寸',
      range: '{field}請輸入 {min} 至 {max} 毫米，以 0.1 毫米為單位。',
      download: '下載 SVG',
      print: '選擇相同的紙張和方向，以 100% 實際大小列印，關閉「符合頁面」。裁切前請先用尺量一下 20 毫米校準線。',
      note: '適合薄紙打樣，未預留紙板厚度',
      privacy: '所有資料只在本機瀏覽器中處理。',
    },
    ja: {
      language: '言語', auto: '自動', bench: '紙箱の設計台',
      title: '二度測って、一度で折る。',
      intro: '差し込み式のふたに、4 面の側板とのりしろ。実線に沿って切り、青い破線で折ります。',
      paper: '用紙', letter: '米国レター', net: '展開寸法', preview: '紙箱の展開図プレビュー',
      unit: 'mm', sizes: '箱の寸法（mm）', original: '元の寸法（mm）',
      w: '幅', d: '奥行き', h: '高さ',
      orientation: '用紙の向き', landscape: '横向き', portrait: '縦向き',
      horizontal: '幅（mm）', vertical: '高さ（mm）',
      margins: '左右に各 8 mm、上下に各 14 mm の余白を確保しています。',
      left: '残り {n}', short: '{n} 不足', exact: 'ぴったり',
      fits: '{paper}・{direction}に収まります', overflow: '{paper}・{direction}に収まりません',
      better: '{direction}に変更', room: '向きを変えると余裕が増えます。',
      change: '向きを変えると原寸で収まります。',
      neither: 'どちらの向きでも収まりません',
      suggest: '{direction}で最大約 {percent}。縮小後の箱は約 {box} です。',
      apply: '縦横比を保って縮小', restore: '元の寸法に戻す',
      scaled: '倍率は約 {percent}、箱は約 {box} です。寸法や用紙を変更すると原寸に戻ります。',
      invalid: '箱の寸法を確認してください',
      range: '{field}は {min}～{max} mm の範囲で 0.1 mm 刻みで入力してください。',
      download: 'SVG をダウンロード',
      print: '用紙のサイズと向きを合わせ、「用紙に合わせる」をオフにして 100% で印刷します。切る前に 20 mm の基準線を定規で確認してください。',
      note: '薄紙の試作用です。厚紙の厚みは考慮していません。',
      privacy: 'すべての処理はこのブラウザー内で完結します。',
    },
    ko: {
      language: '언어', auto: '자동', bench: '종이 상자 작업대',
      title: '두 번 재고, 한 번에 접으세요.',
      intro: '끼워 넣는 뚜껑과 네 개의 옆면, 풀칠할 날개가 있습니다. 실선을 따라 자르고 파란색 점선을 따라 접으세요.',
      paper: '용지', letter: '미국 레터', net: '전개도 크기', preview: '종이 상자 전개도 미리보기',
      unit: 'mm', sizes: '상자 크기(mm)', original: '원래 크기(mm)',
      w: '너비', d: '깊이', h: '높이',
      orientation: '용지 방향', landscape: '가로', portrait: '세로',
      horizontal: '너비(mm)', vertical: '높이(mm)',
      margins: '좌우 각 8 mm, 위아래 각 14 mm의 여백을 제외한 값입니다.',
      left: '{n} 남음', short: '{n} 부족', exact: '딱 맞음',
      fits: '{paper} · {direction} 방향에 맞습니다', overflow: '{paper} · {direction} 방향에 맞지 않습니다',
      better: '{direction} 방향으로 변경', room: '방향을 바꾸면 여유 공간이 더 생깁니다.',
      change: '방향을 바꾸면 원래 크기로 인쇄할 수 있습니다.',
      neither: '어느 방향으로도 용지에 맞지 않습니다',
      suggest: '{direction} 방향에서 최대 약 {percent}까지 가능합니다. 축소 후 상자 크기는 약 {box}입니다.',
      apply: '비율을 유지하며 축소', restore: '원래 크기로 복원',
      scaled: '배율은 약 {percent}, 상자 크기는 약 {box}입니다. 크기나 용지를 변경하면 원래 배율로 돌아갑니다.',
      invalid: '상자 크기를 확인하세요',
      range: '{field} 값은 {min}~{max} mm 범위에서 0.1 mm 단위로 입력하세요.',
      download: 'SVG 다운로드',
      print: '용지 크기와 방향을 맞추고 ‘페이지에 맞추기’를 끈 뒤 100%로 인쇄하세요. 자르기 전에 20 mm 기준선을 자로 확인하세요.',
      note: '얇은 종이로 시제품을 만드는 용도이며 종이 두께는 반영하지 않습니다.',
      privacy: '모든 처리는 이 브라우저 안에서만 이루어집니다.',
    },
    es: {
      language: 'Idioma', auto: 'Automático', bench: 'Taller de embalaje',
      title: 'Mide dos veces. Dobla una.',
      intro: 'Una tapa con lengüeta, cuatro caras y una solapa para pegar. Corta por las líneas continuas y dobla por las líneas azules discontinuas.',
      paper: 'Papel', letter: 'Carta (EE. UU.)', net: 'Desarrollo', preview: 'Vista previa del desarrollo de la caja',
      unit: 'mm', sizes: 'Medidas de la caja (mm)', original: 'Medidas originales (mm)',
      w: 'Ancho', d: 'Fondo', h: 'Alto',
      orientation: 'Orientación', landscape: 'Horizontal', portrait: 'Vertical',
      horizontal: 'Ancho (mm)', vertical: 'Alto (mm)',
      margins: 'Ya se han descontado 8 mm a cada lado y 14 mm arriba y abajo.',
      left: 'Sobran {n}', short: 'Faltan {n}', exact: 'Justo',
      leftOne: 'Sobra {n}', shortOne: 'Falta {n}',
      fits: 'Cabe en {paper} · {direction}', overflow: 'No cabe en {paper} · {direction}',
      better: 'Usar orientación {direction}', room: 'Hay más espacio en la otra orientación.',
      change: 'Cabe a tamaño real en la otra orientación.',
      neither: 'No cabe en ninguna orientación',
      suggest: '{direction} · Escala máxima ≈ {percent}. Caja ≈ {box}.',
      apply: 'Aplicar reducción', restore: 'Restaurar tamaño original',
      scaled: 'Escala ≈ {percent} · Caja ≈ {box}. Al cambiar las medidas o el papel se restablece la escala.',
      invalid: 'Revisa las medidas de la caja',
      range: 'El valor de «{field}» debe estar entre {min} y {max} mm, en pasos de 0,1 mm.',
      download: 'Descargar SVG',
      print: 'Elige el mismo papel y orientación. Imprime al 100 % sin «Ajustar a la página». Antes de cortar, comprueba la línea de 20 mm con una regla.',
      note: 'Para maquetas de papel fino · sin compensación por el grosor del cartón',
      privacy: 'Los datos se procesan solo en este navegador.',
    },
  }

  function detect(languages, fallback) {
    for (const tag of [...(languages || []), fallback]) {
      if (typeof tag !== 'string') continue
      const [language, script, region] = tag.toLowerCase().split(/[-_]/)
      if (language === 'zh') {
        if (script === 'hans') return 'zh-Hans'
        if (script === 'hant') return 'zh-Hant'
        const country = script?.length === 4 ? region : script
        return ['tw', 'hk', 'mo'].includes(country) ? 'zh-Hant' : 'zh-Hans'
      }
      if (Object.hasOwn(messages, language)) return language
    }
    return 'en'
  }

  function preference() {
    try {
      const saved = localStorage.getItem(languagePreferenceName)
      if (Object.hasOwn(messages, saved)) return saved
    } catch { /* Private browsing or file URLs can block storage. */ }
    return 'auto'
  }

  function remember(language) {
    try {
      if (language === 'auto') localStorage.removeItem(languagePreferenceName)
      else localStorage.setItem(languagePreferenceName, language)
    } catch { /* The current selection still works for this session. */ }
  }

  return { messages, detect, preference, remember }
})()

if (typeof module !== 'undefined') module.exports = CartonLanguages
