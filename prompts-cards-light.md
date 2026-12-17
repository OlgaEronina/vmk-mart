# Промпты для карточек комплексов — концепция №2 (светлая)

Блок «Организация похорон» на `home-light.html`. Стилистика та же, что в концепции №1
(премиальный продуктовый рендер, один предмет в кадре), но изображения **цветные** и
подчинены светлой голубой палитре сайта.

## Как это должно работать вместе с сайтом

- Карточка белая, плитка под предметом — нежный голубой градиент `#EAF3FD → #DCEBFB`.
  Поэтому предмет рендерится **на прозрачном фоне (PNG)** либо на очень светлом
  нейтрально-белом — без цветного фона, чтобы не спорить с плиткой.
- Акценты сайта: голубой `#1466C8`, тёплый оранжевый `#D56A1E`. Цвета предметов —
  натуральные, приглушённые: тёплое дерево, лён, хвоя, белые цветы, бронза. Тёплые
  материалы красиво контрастируют с холодной голубой плиткой, а не сливаются с ней.
- Свет холодно-нейтральный (лёгкий голубоватый заполняющий), но **без синего налёта на
  самих предметах**: дерево остаётся тёплым, зелень — зелёной, бронза — золотистой.
- Серия: один ракурс 3/4, один свет, одна высота точки съёмки, одинаковая резкость —
  карточки стоят рядом в сетке 2×2 и должны читаться как одна съёмка.

## Общий стилевой хвост (EN, одинаковый для всех четырёх)

```
Premium studio product render, photorealistic 3D still life, high-end catalog
visualization, single object isolated on a transparent background (PNG with alpha),
soft diffused softbox light from upper left, delicate cool fill light, gentle soft
contact shadow under the object, subtle rim light, crisp micro-textures, natural
muted colors, refined and calm palette, minimalist composition, three-quarter view,
object fully in frame with generous negative space around it, wide shot with
breathing room. No people, no text, no logos, no lettering.
```

## Цветовая гармония (общий цветовой сценарий)

| Предмет | Материалы и цвет | Зачем так |
|---|---|---|
| Гроб «Эконом» | светлое натуральное дерево (сосна, ясень), лён цвета слоновой кости | самый светлый, «тёплый» предмет в серии |
| Венок «Базовый» | тёмная хвоя + белые и кремовые цветы, лента айвори | живая зелень — единственный «природный» акцент |
| Гроб «Расширенный» | тёмный орех, тёплый коричневый лак, хром | самый тёмный и «дорогой» предмет, контраст к светлому фону |
| Урна «Кремация» | тёплая бронза, светлый мрамор постамента | металл и камень, спокойный благородный акцент |

---

## 1. Комплекс «Эконом» — гроб в матовой ткани

**EN**
```
A single object: one simple closed wooden coffin upholstered in matte ivory-beige linen
fabric, modest classic shape, light natural pine wood grain visible on the lid edges,
no gloss, no metal handles, soft fabric weave texture. The coffin stands alone in the
centre of the frame, seen in three-quarter view, fully in frame with generous negative
space around it. Color palette: warm ivory, beige, light honey wood, soft natural muted
tones. Premium studio product render, photorealistic 3D still life, high-end catalog
visualization, isolated on a transparent background (PNG with alpha), soft diffused
softbox light from upper left, delicate cool fill light, gentle soft contact shadow
under the object, subtle rim light, crisp micro-textures, natural muted colors, refined
and calm palette, minimalist composition, three-quarter view, object fully in frame
with generous negative space around it, wide shot with breathing room. No people, no
text, no logos, no lettering.
```

**RU (суть)**
Один предмет: простой закрытый деревянный гроб, обитый матовой льняной тканью
цвета слоновой кости, скромная классическая форма, по краям видна светлая сосновая
текстура, без лака и фурнитуры. Один в центре кадра, ракурс 3/4, целиком в кадре,
прозрачный фон. Палитра: тёплый айвори, беж, светлое медовое дерево.

---

## 2. Комплекс «Базовый» — венок 100 см

**EN**
```
A single object: one large funeral wreath about 100 cm in diameter, made of dark
evergreen fir branches, white roses, cream lilies and soft sage foliage, with a wide
blank ivory satin ribbon across the lower part, no lettering. The wreath stands alone
upright in the centre of the frame, leaning slightly, seen in three-quarter view, fully
in frame with generous negative space around it. Color palette: deep natural greens,
soft white and cream petals, ivory satin, muted and elegant. Premium studio product
render, photorealistic 3D still life, high-end catalog visualization, isolated on a
transparent background (PNG with alpha), soft diffused softbox light from upper left,
delicate cool fill light, gentle soft contact shadow under the object, subtle rim
light, crisp micro-textures, natural muted colors, refined and calm palette, minimalist
composition, three-quarter view, object fully in frame with generous negative space
around it, wide shot with breathing room. No people, no text, no logos, no lettering.
```

**RU (суть)**
Один предмет: большой траурный венок диаметром около 100 см из тёмного хвойного
лапника, белых роз, кремовых лилий и мягкой зелени, с широкой пустой атласной лентой
цвета айвори внизу. Стоит вертикально с лёгким наклоном, ракурс 3/4, прозрачный фон.
Палитра: глубокие природные зелёные, белые и кремовые лепестки, айвори.

---

## 3. Комплекс «Расширенный» — лакированный гроб

**EN**
```
A single object: one elegant glossy lacquered wooden coffin in rich dark walnut with a
deep warm brown mirror-like polished finish, fine polished chrome handles and trim,
classic refined shape, rich soft reflections along the lid and side. The coffin stands
alone in the centre of the frame, seen in three-quarter view, fully in frame with
generous negative space around it. Color palette: dark warm walnut brown, deep amber
lacquer highlights, cool silver chrome accents, muted and luxurious. Premium studio
product render, photorealistic 3D still life, high-end catalog visualization, isolated
on a transparent background (PNG with alpha), soft diffused softbox light from upper
left, delicate cool fill light, gentle soft contact shadow under the object, subtle
rim light, crisp micro-textures, natural muted colors, refined and calm palette,
minimalist composition, three-quarter view, object fully in frame with generous
negative space around it, wide shot with breathing room. No people, no text, no logos,
no lettering.
```

**RU (суть)**
Один предмет: глянцевый лакированный гроб из тёмного ореха с глубокой тёплой
коричневой полировкой, тонкой хромированной фурнитурой, элегантной классической
формы, мягкие блики по крышке и борту. Ракурс 3/4, прозрачный фон. Палитра: тёмный
тёплый орех, янтарные блики лака, холодный хром.

---

## 4. Кремация — урна

**EN**
```
A single object: one elegant funeral urn of classic elongated vase form in warm matte
brushed bronze, with a smooth fitted lid and a fine engraved line pattern, no
inscription, standing on a low round light-grey marble plinth. The urn stands alone in
the centre of the frame, seen in three-quarter view, fully in frame with generous
negative space around it. Color palette: warm brushed bronze with golden-brown sheen,
soft pale grey marble, muted and dignified. Premium studio product render,
photorealistic 3D still life, high-end catalog visualization, isolated on a transparent
background (PNG with alpha), soft diffused softbox light from upper left, delicate cool
fill light, gentle soft contact shadow under the object, subtle rim light, crisp
micro-textures, natural muted colors, refined and calm palette, minimalist composition,
three-quarter view, object fully in frame with generous negative space around it, wide
shot with breathing room. No people, no text, no logos, no lettering.
```

**RU (суть)**
Один предмет: урна классической вытянутой формы из тёплой матовой шлифованной
бронзы, с гладкой притёртой крышкой и тонким гравированным узором без надписей,
на невысоком круглом постаменте из светло-серого мрамора. Ракурс 3/4, прозрачный фон.
Палитра: тёплая бронза с золотисто-коричневым отливом, светлый мрамор.

---

## Негативный промпт (общий для всех)

**EN**
```
black and white, grayscale, monochrome, sepia, neon, oversaturated colors, blue tint
on objects, plastic look, cartoon, illustration, painting, 3d clay, lowres, blur,
noise, distorted geometry, cropped object, cut off edges, multiple objects, clutter,
extra props, group composition, candles, smoke, cemetery, gravestones, church scenery,
harsh flash, hard shadows, colored background, visible backdrop, watermark, logo,
brand marks, text, letters, inscription, numbers, people, faces, hands, gore
```

---

## Технические требования к файлам

- Формат: PNG с прозрачностью (alpha), длинная сторона 1200 px.
- Кадр: горизонтальный 4:3, предмет по центру, целиком, с запасом воздуха.
- Фон: прозрачный. Мягкая контактная тень допускается полупрозрачным слоем.
- Имена файлов (положить в новую папку `assets/img/sets-light/`):
  `coffin-classic.png`, `wreath.png`, `coffin-lacquered.png`, `urn.png`.
- После генерации в `home-light.html` у четырёх `<img>` в `.plan__media` заменить путь
  `assets/img/sets/…` на `assets/img/sets-light/…` (или перезаписать файлы с теми же
  именами, если папка не нужна).
- Серийность: один сид/стиль, одинаковый ракурс и масштаб; при необходимости
  сгенерировать первые кадры, выбрать лучший и остальные делать с ним как референсом.
- Постобработка: слегка приглушить насыщенность (HSB S −10…−15 %), проверить, что
  белое не ушло в синеву, а тени мягкие; выровнять высоту предмета в кадре.
