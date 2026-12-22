// Фото с телефона: выбрать и сжать до JPEG разумного размера (строка data:image/jpeg;base64,…),
// чтобы оно поместилось в документ Firestore (до ~0,9 МБ) и быстро загружалось.

// Поле выбора добавляем на страницу: на iPhone у поля вне страницы
// событие выбора иногда не приходит — и кажется, что ничего не произошло.
export function pickFiles({ multiple = false, accept = 'image/*' } = {}) {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = accept;
    input.multiple = multiple;
    input.style.cssText = 'position:fixed;left:-1000px;top:0;width:1px;height:1px;opacity:0';
    document.body.appendChild(input);
    const done = (files) => { input.remove(); resolve(files); };
    input.addEventListener('change', () => done([...(input.files || [])]), { once: true });
    input.addEventListener('cancel', () => done([]), { once: true });
    input.click();
  });
}

export async function pickPhoto() {
  const files = await pickFiles();
  return files[0] || null;
}

export function loadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const timer = setTimeout(() => reject(new Error('Фото открывается слишком долго')), 30000);
    img.onload = () => { clearTimeout(timer); resolve(img); };
    img.onerror = () => { clearTimeout(timer); reject(new Error('Не удалось открыть фото')); };
    img.src = url;
  });
}

// Рамка записывается параметром MIME в той же строке с фото.
// Сам JPEG остаётся целым и открывается как обычный data URL.
export function readProfilePhoto(value) {
  const data = typeof value === 'string' ? value : '';
  const framed = data.match(/^(data:image\/[a-z0-9.+-]+);baton-frame=([^;]*)(;base64,)/i);
  if (!framed) return { data, crop: null };
  const [x, y, width, height, ...extra] = framed[2].split('~').map(Number);
  const valid = !extra.length && [x, y, width, height].every(Number.isFinite)
    && x >= 0 && y >= 0 && width > 0 && height > 0 && x + width <= 1.000001 && y + height <= 1.000001;
  return {
    data: framed[1] + framed[3] + data.slice(framed[0].length),
    crop: valid ? { x, y, width, height } : null,
  };
}

export function writeProfilePhoto(data, crop) {
  if (!crop) return data;
  const bounds = [crop.x, crop.y, crop.width, crop.height].join('~');
  return data.replace(/^(data:image\/[a-z0-9.+-]+);base64,/i, `$1;baton-frame=${bounds};base64,`);
}

export function photoCropStyle(crop) {
  if (!crop) return '';
  const { x, y, width, height } = crop;
  return `--photo-left:${-100 * x / width}%;--photo-top:${-100 * y / height}%;--photo-width:${100 / width}%;--photo-height:${100 / height}%`;
}

// Вход — файл или уже сохранённое фото; max — длинная сторона в пикселях.
export async function compressPhoto(source, { max = 1280, quality = 0.8, limit = 850000 } = {}) {
  const fromFile = typeof source !== 'string';
  const url = fromFile ? URL.createObjectURL(source) : source;
  try {
    const img = await loadImage(url);
    let scale = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    let q = quality;
    for (let i = 0; i < 8; i++) {
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      const data = canvas.toDataURL('image/jpeg', q);
      if (data.length <= limit) return data;
      scale *= 0.82;
      q = Math.max(0.55, q - 0.06);
    }
    throw new Error('Фото слишком большое');
  } finally {
    if (fromFile) URL.revokeObjectURL(url);
  }
}
