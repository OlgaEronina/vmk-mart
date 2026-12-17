# Промпты для карточек комплексов («Организация похорон»)

**Один предмет в кадре.** Каждая карточка получает свой одиночный объект — так серия
читается быстрее и не превращается в «натюрморт». Предмет стоит по центру, целиком в кадре,
с запасом воздуха по краям, на чистом белом фоне.

Стиль: премиальный монохромный продуктовый рендер, серый тональный ряд без цвета,
мягкий студийный свет, аккуратная контактная тень. Горизонтальный кадр 4:3
(например, 2000 × 1500 px).

Во всех промптах: без людей, без текста и надписей (таблички и ленты пустые),
без логотипов, без цвета.

| Карточка | Предмет | Почему он |
|---|---|---|
| Эконом | Гроб, обитый матовой тканью | Базовый предмет, который ждут увидеть |
| Базовый | Венок 100 см с пустой лентой | То, что добавляется к базовому набору |
| Расширенный | Лакированный гроб | Тот же силуэт, но другой класс отделки |
| Кремация | Урна | Сразу отличает кремацию от остальных |

---

## 1. Комплекс «Эконом» — гроб

**EN**
```
A single object: one simple closed wooden coffin upholstered in matte light-grey fabric, modest classic shape, no gloss, no metal handles, visible matte wood grain. The coffin stands alone in the centre of the frame, seen in three-quarter view, fully in frame with generous negative space around it. Premium monochrome studio product render, black-and-white, only shades of grey, photorealistic 3D still life, high-end catalog visualization, seamless pure white background, soft diffused softbox light from upper left, gentle contact shadow under the object, subtle rim light, crisp micro-textures, deep clean tonal range, minimalist composition, wide shot with breathing room. No people, no text, no logos, no color.
```

**RU (суть)**
Один предмет: простой закрытый деревянный гроб, обитый матовой светло-серой тканью, скромной классической формы, без лака и металлической фурнитуры, видна матовая текстура дерева. Стоит один в центре кадра, ракурс 3/4, целиком в кадре, вокруг воздух.

---

## 2. Комплекс «Базовый» — венок

**EN**
```
A single object: one large funeral wreath about 100 cm in diameter, made of dark evergreen branches and white flowers, with a wide blank satin ribbon across the lower part, no lettering. The wreath stands alone upright in the centre of the frame, leaning slightly, seen in three-quarter view, fully in frame with generous negative space around it. Premium monochrome studio product render, black-and-white, only shades of grey, photorealistic 3D still life, high-end catalog visualization, seamless pure white background, soft diffused softbox light from upper left, gentle contact shadow under the object, subtle rim light, crisp micro-textures, deep clean tonal range, minimalist composition, wide shot with breathing room. No people, no text, no logos, no color.
```

**RU (суть)**
Один предмет: большой траурный венок диаметром около 100 см из тёмного хвойного лапника и белых цветов, с широкой пустой атласной лентой в нижней части. Стоит вертикально в центре кадра с лёгким наклоном, ракурс 3/4, целиком в кадре.

---

## 3. Комплекс «Расширенный» — лакированный гроб

**EN**
```
A single object: one glossy lacquered wooden coffin with a deep mirror-like polished finish and fine metal handles, elegant classic shape, rich reflections along the lid and side. The coffin stands alone in the centre of the frame, seen in three-quarter view, fully in frame with generous negative space around it. Premium monochrome studio product render, black-and-white, only shades of grey, photorealistic 3D still life, high-end catalog visualization, seamless pure white background, soft diffused softbox light from upper left, gentle contact shadow under the object, subtle rim light, crisp micro-textures, deep clean tonal range, minimalist composition, wide shot with breathing room. No people, no text, no logos, no color.
```

**RU (суть)**
Один предмет: глянцевый лакированный деревянный гроб с зеркальной полировкой и тонкой металлической фурнитурой, элегантной классической формы, с богатыми бликами по крышке и борту. Один в центре кадра, ракурс 3/4, целиком в кадре.

---

## 4. Кремация — урна

**EN**
```
A single object: one elegant funeral urn of classic elongated vase form in matte brushed metal, with a smooth fitted lid and a fine engraved line pattern, no inscription. The urn stands alone on a low round stone plinth in the centre of the frame, seen in three-quarter view, fully in frame with generous negative space around it. Premium monochrome studio product render, black-and-white, only shades of grey, photorealistic 3D still life, high-end catalog visualization, seamless pure white background, soft diffused softbox light from upper left, gentle contact shadow under the object, subtle rim light, crisp micro-textures, deep clean tonal range, minimalist composition, wide shot with breathing room. No people, no text, no logos, no color.
```

**RU (суть)**
Один предмет: урна классической вытянутой формы из матового шлифованного металла, с гладкой притёртой крышкой и тонким гравированным узором без надписей. Стоит одна на невысоком круглом каменном постаменте в центре кадра, ракурс 3/4, целиком в кадре.

---

## Цветные версии для ховера на карточках

В карточках лежат ч/б рендеры, а на наведении поверх них проявляется цветной слой
(`assets/img/sets/*-color.png`). Цветные версии делаются из тех же ч/б файлов как
image-to-image правка — так кадр, ракурс и тени остаются идентичными, меняется только цвет.

Общий шаблон промпта (подставляется предмет):

```
Colorize this exact studio product photograph. Keep the identical object, camera angle,
framing, soft shadows and pure white seamless background. Natural realistic muted colors:
<цвет предмета>. Premium catalog look, colors muted and tasteful, not oversaturated.
Do not change the shape, position or composition. No text, no logos, no people.
```

| Файл | `<цвет предмета>` |
|---|---|
| `coffin-classic-color.png` | обитый светлой бежево-серой льняной тканью корпус, светлое натуральное сосновое дерево с видимой текстурой |
| `wreath-color.png` | тёмно-зелёные хвойные ветви, белые и кремовые розы и лилии, атласная лента цвета слоновой кости |
| `coffin-lacquered-color.png` | тёмный орех с тёплым глубоким коричневым лаком и бликами, полированный хром фурнитуры |
| `urn-color.png` | тёплая шлифованная бронза с золотисто-коричневым отливом, постамент из светло-серого мрамора |

Требования к файлам: тот же кадр, что у ч/б версии, фон — чистый белый (убирается маской),
длинная сторона 1200 px, PNG.

---

## Негативный промпт (общий для всех)

**EN**
```
color, tint, saturation, sepia, gold, bronze, warm hue, text, letters, inscription, numbers, watermark, logo, brand marks, people, faces, hands, candles, smoke, cemetery, gravestones, church scenery, multiple objects, clutter, extra props, group composition, harsh flash, hard shadows, lowres, blur, noise, distorted geometry, cropped object, cut off edges, cartoon, illustration, painting, plastic look, crucifixion scene, gore
```

---

## Технические заметки

- **Один предмет:** если генератор любит дорисовывать «композицию», добавлять в промпт `single object, isolated, one item only` и в негатив — `multiple objects, group composition, clutter`.
- **Кадрирование:** предмет целиком, с воздухом сверху и снизу — иначе при подгонке под карточку обрежется крышка или основание.
- **Фон:** чистый белый `#FFFFFF` (сольётся с фоном белой карточки) либо PNG с прозрачностью.
- **Серийность:** одинаковый стилевой хвост, один сид и схожий ракурс 3/4 — гроб, венок и урна должны смотреться как одна съёмочная серия.
- **Постобработка:** при тёплом оттенке перевести в Grayscale/Desaturate, подтянуть уровни; тени и блики мягкие, без «пластика».

---

## Если нужен другой набор предметов

Если хочется уйти от двух гробов подряд, поменяйте предметы местами:
«Эконом» — простой деревянный крест, «Базовый» — венок 100 см, «Расширенный» — лакированный гроб,
«Кремация» — урна. Серия читается как рост: крест → венок → гроб → урна.
Меняется только первая фраза промпта — стилевой хвост остаётся тем же.
