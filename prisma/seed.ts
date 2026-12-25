import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

type UnitSeed = {
  number: string;
  rooms: number | null;
  floor: number;
  area: number;
  livingArea?: number;
  kitchenArea?: number;
  price: number;
  status: 'AVAILABLE' | 'RESERVED' | 'SOLD';
  layoutImage: string;
  features: string[];
  balcony?: string;
  bathroom?: string;
  windowView?: string;
  ceilingHeight?: number;
};

const apartments: UnitSeed[] = [
  { number: '1', rooms: 1, floor: 1, area: 36.4, livingArea: 18.2, kitchenArea: 8.8, price: 4950000, status: 'SOLD', layoutImage: '/images/plans/plan-1.svg', features: ['Панорамные окна', 'Двор без машин'], balcony: 'Балкон 4,2 м²', bathroom: 'Совмещённый', windowView: 'Во двор', ceilingHeight: 2.8 },
  { number: '2', rooms: 2, floor: 1, area: 54.8, livingArea: 25.4, kitchenArea: 11.6, price: 7450000, status: 'SOLD', layoutImage: '/images/plans/plan-2.svg', features: ['Тёплый пол в санузле', 'Кладовая в подарок'], balcony: 'Балкон 5,8 м²', bathroom: 'Раздельный', windowView: 'Во двор', ceilingHeight: 2.8 },
  { number: '3', rooms: 1, floor: 1, area: 41.2, livingArea: 20.1, kitchenArea: 9.8, price: 5550000, status: 'SOLD', layoutImage: '/images/plans/plan-1.svg', features: ['Вход с отдельного крыльца'], balcony: 'Балкон 4,5 м²', bathroom: 'Совмещённый', windowView: 'На улицу', ceilingHeight: 2.8 },
  { number: '4', rooms: 0, floor: 2, area: 26.5, livingArea: 16.8, kitchenArea: 5.2, price: 3690000, status: 'SOLD', layoutImage: '/images/plans/plan-studio.svg', features: ['Готовая стяжка пола', 'Высокие потолки'], balcony: 'Лоджия 3,4 м²', bathroom: 'Совмещённый', windowView: 'Во двор', ceilingHeight: 2.85 },
  { number: '5', rooms: 1, floor: 2, area: 38.7, livingArea: 19.4, kitchenArea: 9.1, price: 5180000, status: 'SOLD', layoutImage: '/images/plans/plan-1.svg', features: ['Кирпичные стены', 'Тихое место'], balcony: 'Балкон 4,6 м²', bathroom: 'Совмещённый', windowView: 'Во двор', ceilingHeight: 2.85 },
  { number: '6', rooms: 2, floor: 2, area: 56.3, livingArea: 26.8, kitchenArea: 12.0, price: 7550000, status: 'SOLD', layoutImage: '/images/plans/plan-2.svg', features: ['Спальня изолирована', 'Место под кондиционер'], balcony: 'Балкон 6,0 м²', bathroom: 'Раздельный', windowView: 'На улицу', ceilingHeight: 2.85 },
  { number: '7', rooms: 3, floor: 2, area: 72.1, livingArea: 38.5, kitchenArea: 13.2, price: 9850000, status: 'SOLD', layoutImage: '/images/plans/plan-3.svg', features: ['Две спальни', 'Большая кухня-гостиная'], balcony: 'Балкон 7,2 м²', bathroom: 'Два санузла', windowView: 'Угловая квартира', ceilingHeight: 2.85 },
  { number: '8', rooms: 1, floor: 3, area: 39.1, livingArea: 19.8, kitchenArea: 9.3, price: 5290000, status: 'SOLD', layoutImage: '/images/plans/plan-1.svg', features: ['Вид на парк', 'Тёплые полы'], balcony: 'Балкон 4,8 м²', bathroom: 'Совмещённый', windowView: 'В парк', ceilingHeight: 2.85 },
  { number: '9', rooms: 2, floor: 3, area: 58.4, livingArea: 27.9, kitchenArea: 12.4, price: 7890000, status: 'SOLD', layoutImage: '/images/plans/plan-2.svg', features: ['Кухня-гостиная', 'Гардеробная'], balcony: 'Балкон 6,2 м²', bathroom: 'Раздельный', windowView: 'В парк', ceilingHeight: 2.85 },
  { number: '10', rooms: 2, floor: 3, area: 61.2, livingArea: 29.1, kitchenArea: 12.8, price: 8250000, status: 'SOLD', layoutImage: '/images/plans/plan-2.svg', features: ['Угловые окна', 'Кладовая в подарок'], balcony: 'Балкон 6,4 м²', bathroom: 'Раздельный', windowView: 'Угловая квартира', ceilingHeight: 2.85 },
  { number: '11', rooms: 3, floor: 3, area: 74.8, livingArea: 39.7, kitchenArea: 14.1, price: 10250000, status: 'SOLD', layoutImage: '/images/plans/plan-3.svg', features: ['Просторная прихожая', 'Два санузла'], balcony: 'Балкон 7,5 м²', bathroom: 'Два санузла', windowView: 'Во двор и парк', ceilingHeight: 2.85 },
  { number: '12', rooms: 0, floor: 4, area: 27.2, livingArea: 17.2, kitchenArea: 5.4, price: 3820000, status: 'SOLD', layoutImage: '/images/plans/plan-studio.svg', features: ['Вид на город', 'Готовая стяжка'], balcony: 'Лоджия 3,6 м²', bathroom: 'Совмещённый', windowView: 'Вид на город', ceilingHeight: 2.85 },
  { number: '13', rooms: 1, floor: 4, area: 42.0, livingArea: 21.0, kitchenArea: 10.2, price: 5690000, status: 'SOLD', layoutImage: '/images/plans/plan-1.svg', features: ['Увеличенная кухня', 'Панорамное окно'], balcony: 'Балкон 5,1 м²', bathroom: 'Совмещённый', windowView: 'Вид на город', ceilingHeight: 2.85 },
  { number: '14', rooms: 2, floor: 4, area: 60.5, livingArea: 29.3, kitchenArea: 12.6, price: 8190000, status: 'SOLD', layoutImage: '/images/plans/plan-2.svg', features: ['Изолированные комнаты', 'Вид на реку'], balcony: 'Балкон 6,5 м²', bathroom: 'Раздельный', windowView: 'Вид на воду', ceilingHeight: 2.85 },
  { number: '15', rooms: 3, floor: 4, area: 78.3, livingArea: 41.2, kitchenArea: 15.0, price: 10750000, status: 'SOLD', layoutImage: '/images/plans/plan-3.svg', features: ['Мастер-спальня', 'Гардеробная', 'Два санузла'], balcony: 'Балкон 8,0 м²', bathroom: 'Два санузла', windowView: 'Вид на воду', ceilingHeight: 2.9 },
  { number: '16', rooms: 2, floor: 5, area: 57.6, livingArea: 28.0, kitchenArea: 12.2, price: 7780000, status: 'SOLD', layoutImage: '/images/plans/plan-2.svg', features: ['Последний этаж', 'Потолки 3 метра'], balcony: 'Балкон 6,1 м²', bathroom: 'Раздельный', windowView: 'Панорама города', ceilingHeight: 3.0 },
  { number: '17', rooms: 3, floor: 5, area: 81.4, livingArea: 43.0, kitchenArea: 15.6, price: 11350000, status: 'SOLD', layoutImage: '/images/plans/plan-3.svg', features: ['Пентхаус', 'Каминный портал', 'Терраса'], balcony: 'Терраса 12,4 м²', bathroom: 'Два санузла', windowView: 'Панорама города', ceilingHeight: 3.0 },
];

function apartmentDescription(u: UnitSeed) {
  const rooms = u.rooms === 0 ? 'Студия' : u.rooms === 1 ? '1-комнатная квартира' : `${u.rooms}-комнатная квартира`;
  return `${rooms} площадью ${String(u.area).replace('.', ',')} м² на ${u.floor} этаже. ${u.windowView ? `Окна: ${u.windowView.toLowerCase()}.` : ''} ${u.features.join(', ')}.`;
}

const storages = [
  { area: 3.5, price: 280000, status: 'SOLD' },
  { area: 4.2, price: 320000, status: 'SOLD' },
  { area: 5.0, price: 370000, status: 'SOLD' },
  { area: 5.8, price: 420000, status: 'SOLD' },
  { area: 6.4, price: 460000, status: 'SOLD' },
  { area: 3.8, price: 295000, status: 'SOLD' },
  { area: 4.6, price: 345000, status: 'SOLD' },
  { area: 5.5, price: 405000, status: 'SOLD' },
  { area: 6.9, price: 500000, status: 'SOLD' },
  { area: 7.8, price: 560000, status: 'SOLD' },
] as const;

async function main() {
  console.log('Очистка базы…');
  await prisma.lead.deleteMany();
  await prisma.faqItem.deleteMany();
  await prisma.progressUpdate.deleteMany();
  await prisma.document.deleteMany();
  await prisma.unit.deleteMany();
  await prisma.building.deleteMany();
  await prisma.project.deleteMany();
  await prisma.user.deleteMany();

  const adminEmail = process.env.ADMIN_EMAIL || 'admin@mir-sk.ru';
  const adminPassword = process.env.ADMIN_PASSWORD || 'admin12345';
  const passwordHash = await bcrypt.hash(adminPassword, 10);

  await prisma.user.create({
    data: {
      email: adminEmail,
      passwordHash,
      name: 'Администратор продаж',
      role: 'ADMIN',
    },
  });

  console.log('Создание проекта…');
  const project = await prisma.project.create({
    data: {
      slug: 'vidanskiy',
      name: 'Жилой дом «Виданский»',
      shortName: 'СК «МИР»',
      tagline: 'Малоквартирный дом бизнес-класса в центре Петрозаводска',
      description:
        '«Виданский» — это пять этажей, всего 17 квартир, собственный офис на первой линии и десять кладовых. Кирпично-монолитная технология, закрытый двор без машин и тихий центр города. Дом введён в эксплуатацию 6 декабря 2021 года, все помещения проданы.',
      address: 'г. Петрозаводск, ул. Гоголя, 23',
      city: 'Петрозаводск',
      latitude: 61.780174,
      longitude: 34.355483,
      mapZoom: 17,
      heroTitle: 'Дом, в котором хочется остаться',
      heroSubtitle:
        '17 квартир, 1 офис и 10 кладовых в малоквартирном кирпично-монолитном доме. Дом сдан 6 декабря 2021 года — все помещения проданы. Двор без машин и центр Петрозаводска.',
      heroImage: '/images/house/hero.jpg',
      usp: JSON.stringify([
        'Всего 17 квартир — ваш сосед не случайный человек',
        'Кирпично-монолитная технология, срок службы более 100 лет',
        'Закрытый двор без машин и места для отдыха',
        'Дом введён в эксплуатацию 6 декабря 2021 года',
      ]),
      advantages: JSON.stringify([
        { title: 'Малоквартирный формат', text: 'Пять этажей и 17 квартир: спокойный подъезд, узнаваемые соседи и никаких очередей на парковке.' },
        { title: 'Кирпич и монолит', text: 'Наружные стены из керамического кирпича, монолитный каркас. Тепло зимой, прохладно летом, тишина внутри.' },
        { title: 'Продуманные планировки', text: 'От студий 26,5 м² до трёхкомнатного пентхауса 81,4 м² с террасой. Изолированные комнаты и гардеробные.' },
        { title: 'Инфраструктура рядом', text: 'Школа, детский сад, поликлиника и набережная — в пределах 10 минут пешком. Остановка транспорта у дома.' },
        { title: 'Своя кладовая', text: '10 кладовых в подвальном этаже: коляски, велосипеды, шины и сезонные вещи больше не занимают балкон.' },
        { title: 'Отделка под ключ', text: 'По желанию — чистовая отделка в трёх комплектациях: базовая, комфорт и улучшенная. Заезжайте и живите.' },
      ]),
      phone: '+7 (8142) 59-58-95',
      phoneSales: '+7 (921) 727-17-17',
      email: 'mir-sk-office@mail.ru',
      telegram: 'https://t.me/mir_sk',
      whatsapp: 'https://wa.me/79217271717',
      metrikaId: '',
      ogImage: null,
      isPublished: true,
      isFeatured: true,
      sortOrder: 0,
    },
  });

  const building = await prisma.building.create({
    data: {
      projectId: project.id,
      name: 'Корпус 1',
      slug: 'korp-1',
      floors: 5,
      completionDate: '6 декабря 2021',
      description:
        'Пятиэтажный кирпично-монолитный дом на 17 квартир. Введён в эксплуатацию 6 декабря 2021 года. На первом этаже — коммерческий офис с отдельным входом, в подвале — 10 кладовых.',
      progress: 100,
      sortOrder: 0,
    },
  });

  console.log('Создание квартир, офиса и кладовых…');
  let sort = 0;
  for (const u of apartments) {
    sort += 1;
    await prisma.unit.create({
      data: {
        buildingId: building.id,
        number: u.number,
        type: 'APARTMENT',
        rooms: u.rooms,
        floor: u.floor,
        area: u.area,
        livingArea: u.livingArea,
        kitchenArea: u.kitchenArea,
        price: u.price,
        pricePerMeter: Math.round(u.price / u.area),
        status: u.status,
        layoutImage: u.layoutImage,
        description: apartmentDescription(u),
        features: JSON.stringify(u.features),
        ceilingHeight: u.ceilingHeight,
        balcony: u.balcony,
        bathroom: u.bathroom,
        windowView: u.windowView,
        sortOrder: sort,
      },
    });
  }

  await prisma.unit.create({
    data: {
      buildingId: building.id,
      number: 'Офис 1',
      type: 'OFFICE',
      rooms: null,
      floor: 1,
      area: 85.5,
      price: 12900000,
      pricePerMeter: Math.round(12900000 / 85.5),
      status: 'SOLD',
      layoutImage: '/images/plans/plan-office.svg',
      description:
        'Коммерческое помещение на первой линии с отдельным входом и витринными окнами. Подходит под офис, салон, клинику или кофейню. Высокий пешеходный трафик, своя парковка для клиентов.',
      features: JSON.stringify(['Отдельный вход с улицы', 'Витринные окна', 'Своя парковка', 'Возможна перепланировка']),
      ceilingHeight: 3.2,
      bathroom: 'Санузел и кухня',
      windowView: 'Первая линия',
      sortOrder: 100,
    },
  });

  for (let i = 0; i < storages.length; i++) {
    const s = storages[i];
    await prisma.unit.create({
      data: {
        buildingId: building.id,
        number: `Кладовая ${i + 1}`,
        type: 'STORAGE',
        rooms: null,
        floor: -1,
        area: s.area,
        price: s.price,
        pricePerMeter: Math.round(s.price / s.area),
        status: s.status,
        layoutImage: '/images/plans/plan-storage.svg',
        description: `Кладовая площадью ${String(s.area).replace('.', ',')} м² в подвальном этаже дома. Сухое отапливаемое помещение с металлической дверью и стеллажами.`,
        features: JSON.stringify(['Отапливаемое помещение', 'Металлическая дверь', 'Освещение']),
        ceilingHeight: 2.4,
        sortOrder: 200 + i,
      },
    });
  }

  console.log('Создание фотоотчётов…');
  const progressUpdates = [
    { month: 'Октябрь 2021', title: 'Фасад, кровля и окна', description: 'Дом полностью остеклён, смонтирована кровля, выполнена отделка фасада керамическим кирпичом. Завершены инженерные сети и благоустройство территории.', imageUrl: '/images/progress/progress-1.jpg', sortOrder: 1 },
    { month: 'Январь 2021', title: 'Отделка фасада и остекление', description: 'Возведены стены и перекрытия всех пяти этажей, установлены оконные блоки, начата облицовка фасада. На площадке работают строительные леса.', imageUrl: '/images/progress/progress-2.jpg', sortOrder: 2 },
    { month: 'Сентябрь 2020', title: 'Монолитный каркас и кровля', description: 'Завершено возведение монолитного каркаса здания, ведётся кладка наружных стен и монтаж кровли.', imageUrl: '/images/progress/progress-3.jpg', sortOrder: 3 },
    { month: 'Май 2020', title: 'Начало работ: фундамент', description: 'Выполнены земляные работы, забетонированы фундамент и стены подвального этажа, начато возведение первого этажа.', imageUrl: '/images/progress/progress-4.jpg', sortOrder: 4 },
  ];
  for (const p of progressUpdates) {
    await prisma.progressUpdate.create({ data: { ...p, buildingId: building.id } });
  }

  console.log('Создание документов…');
  const documents = [
    { title: 'Разрешение на строительство', category: 'PERMIT', fileUrl: '/docs/resolution.pdf', fileName: 'razreshenie-na-stroitelstvo.pdf', fileSize: '1,1 МБ', sortOrder: 1 },
    { title: 'Проектная декларация', category: 'PROJECT_DECLARATION', fileUrl: '/docs/project-declaration.pdf', fileName: 'proektnaya-deklaraciya.pdf', fileSize: '1,1 МБ', sortOrder: 2 },
    { title: 'Заключение экспертизы', category: 'EXPERTISE', fileUrl: '/docs/expertise.pdf', fileName: 'zaklyuchenie-ekspertizy.pdf', fileSize: '0,9 МБ', sortOrder: 3 },
  ];
  for (const d of documents) {
    await prisma.document.create({ data: { ...d, buildingId: building.id } });
  }

  console.log('Создание вопросов и ответов…');
  const faqs = [
    {
      category: 'Покупка',
      question: 'Как забронировать квартиру и на какой срок?',
      answer: 'Бесплатное бронирование осуществляется на срок до 7 календарных дней. Если вы подаёте заявку на ипотеку в офисе компании, бронирование продлевается на весь срок рассмотрения заявки банком.',
    },
    {
      category: 'Покупка',
      question: 'Как проходит сделка и чем защищены деньги покупателя?',
      answer: 'Приобретение квартиры оформляется договором долевого участия с регистрацией в Росреестре по 214-ФЗ. Расчёты проходят через счёт эскроу: застройщик получает средства только после ввода дома в эксплуатацию. Все условия — площадь, цена и срок сдачи — фиксируются в ДДУ.',
    },
    {
      category: 'Покупка',
      question: 'Можно ли купить квартиру с отделкой?',
      answer: 'Да. Доступны комплектации «Базовая», «Комфорт», «Улучшенная», а также индивидуальная отделка под ключ и отделка из материалов заказчика. Предварительный расчёт стоимости бесплатный, гарантия на выполненные работы — 1 год. Подробнее — в разделе «Отделка».',
    },
    {
      category: 'Ипотека',
      question: 'Какие условия рассрочки на период строительства?',
      answer: 'Первоначальный взнос — от 20% стоимости квартиры, его нужно внести в течение 5 дней после регистрации договора долевого участия. Остаток вносится до ввода дома в эксплуатацию равными частями ежемесячно. График платежей составляется индивидуально и фиксируется в договоре.',
    },
    {
      category: 'Ипотека',
      question: 'Можно ли взять отсрочку, если я продаю старую квартиру?',
      answer: 'Да. По программе «Отсрочка платежа на 6 месяцев» первоначальный взнос — от 40% (в течение 10 дней после регистрации ДДУ), остаток вносится через 6 месяцев за счёт собственных средств или ипотеки. Если вы готовы внести от 50%, доступна программа «50/50» с индивидуальным графиком и возможностью отсрочить остаток перед вводом дома.',
    },
    {
      category: 'Ипотека',
      question: 'Как использовать материнский капитал?',
      answer: 'После достижения ребёнком 3 лет материнский капитал принимается как взнос по договору долевого участия. До 3 лет его можно направить на погашение ипотечного кредита. Также маткапитал может быть первоначальным взносом по ипотеке: вы вносите только недостающую до требуемого банком размера сумму, а после перечисления средств государством сумма кредита уменьшается.',
    },
    {
      category: 'Ипотека',
      question: 'Можно ли оформить ипотеку, не приходя в банк?',
      answer: 'Да. Заявку на кредит до 30 лет можно подать в отделе продаж — на это уйдёт около 30 минут, рассмотрение занимает до 3 дней. Документы и справки готовятся бесплатно, а на период рассмотрения квартира бронируется за вами. Кредит можно привлечь как при подписании ДДУ, так и позже — дополнительным соглашением.',
    },
    {
      category: 'Ипотека',
      question: 'Доступна ли военная ипотека для участников НИС?',
      answer: 'Да. Участник НИС может приобрести квартиру через 3 года после вступления в систему. Первоначальный взнос и обслуживание кредита оплачивает ФГКУ «Росвоенипотека» за счёт именного накопительного счёта. Документы подаются в отделе продаж, срок рассмотрения заявки — до 2 дней, оформление документов для «Росвоенипотеки» бесплатное.',
    },
    {
      category: 'Ипотека',
      question: 'Можно ли погасить ипотечный кредит досрочно?',
      answer: 'Да. Частичное или полное досрочное погашение допускается без ограничений. При досрочном погашении сокращается ежемесячный платёж или срок кредитования (в зависимости от условий кредитного договора), а переплата по процентам уменьшается.',
    },
    {
      category: 'Ипотека',
      question: 'На каком этапе сделки лучше брать ипотеку?',
      answer: 'Ипотеку можно оформить как при подписании ДДУ, так и позже — дополнительным соглашением. Второй вариант часто выбирают, когда сначала платят по графику рассрочки, формируя первоначальный взнос, или продают имеющуюся недвижимость. Актуальные условия и ставку менеджер подтвердит до подписания договора.',
    },
    {
      category: 'Документы',
      question: 'Почему важна государственная регистрация договора долевого участия?',
      answer: 'Государственная регистрация ДДУ в Росреестре гарантирует, что на приобретаемый объект заключён лишь один договор, а ваши права на квартиру защищены законом. Договор без регистрации не считается заключённым.',
    },
    {
      category: 'Документы',
      question: 'Можно ли включить несовершеннолетних детей в договор долевого участия?',
      answer: 'Да. Дети и несовершеннолетние граждане могут быть включены в ДДУ с выделением долей. Это необходимо, например, если вы подаёте документы в органы опеки для получения разрешения на продажу вторичной недвижимости.',
    },
    {
      category: 'Документы',
      question: 'Когда оформляется налоговый вычет на квартиру?',
      answer: 'Документы для оформления налогового вычета подаются в налоговую службу в год, следующий за подписанием акта приёма-передачи квартиры. Акт приёма-передачи, подписанный с застройщиком, является основанием для оформления вычета независимо от того, когда вы зарегистрировали право собственности.',
    },
    {
      category: 'Документы',
      question: 'Почему квартиры одинаковой площади отличаются по цене?',
      answer: 'На стоимость влияют технология строительства и материалы, этаж и вид из окон, высота потолков, наличие балкона или террасы, кладовой и количество санузлов. Кирпично-монолитная технология дороже панельной, но обеспечивает тепло, тишину и срок службы здания более 100 лет.',
    },
    {
      category: 'Отделка',
      question: 'Что входит в отделку под ключ и сколько она занимает?',
      answer: 'Специалист выезжает на объект и делает обмеры, готовит проект и ведомость работ, после чего мы закупаем и доставляем материалы, выполняем комплекс отделочных работ под контролем технадзора и принимаем результат вместе с вами. Гарантия на работы — 1 год. Ориентировочный срок: до 2 месяцев для однокомнатной и до 3,5 месяцев для трёхкомнатной квартиры. Обои и осветительное оборудование обычно поставляет заказчик.',
    },
    {
      category: 'Общее',
      question: 'Почему стоит выбрать малоквартирный дом «Виданский»?',
      answer: 'В доме всего пять этажей, 17 квартир, один коммерческий офис и 10 кладовых. Малоквартирный формат — это спокойный подъезд, узнаваемые соседи и отсутствие очередей на парковке. Закрытый двор без машин, панорамные окна и центр Петрозаводска делают дом комфортным для жизни.',
    },
  ];
  for (let i = 0; i < faqs.length; i++) {
    await prisma.faqItem.create({
      data: {
        projectId: project.id,
        question: faqs[i].question,
        answer: faqs[i].answer,
        category: faqs[i].category,
        sortOrder: i + 1,
        isPublished: true,
      },
    });
  }

  console.log('Демо-заявка…');
  await prisma.lead.create({
    data: {
      projectId: project.id,
      buildingId: building.id,
      type: 'VIEWING',
      name: 'Демо-клиент',
      phone: '+7 (900) 000-00-00',
      email: 'demo@example.com',
      message: 'Хочу посмотреть двухкомнатную квартиру № 6 в субботу.',
      source: 'seed',
      status: 'NEW',
    },
  });

  console.log('Готово!');
  console.log(`Админ: ${adminEmail} / ${adminPassword}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
