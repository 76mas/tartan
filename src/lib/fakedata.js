export const dashboardData = {
  status: {
    teamNumber: 16,
    bookingNumber: 10,
    tournamentNumber: 1,
    monyperMonth: "2 مليون د.ع",
    expenses: "1.3 مليون د.ع",
  },
  weekActivity: [
    {
      day: "السبت",
      mony: 10000,
    },
    {
      day: "الاحد",
      mony: 150000,
    },
    {
      day: "الاثنين",
      mony: 10000,
    },
    {
      day: "الثلاثاء",
      mony: 110000,
    },
    {
      day: "الاربعاء",
      mony: 120000,
    },
    {
      day: "الخميس",
      mony: 170000,
    },
    {
      day: "الجمعة",
      mony: 10000,
    },
  ],
};

// نولّد التاريخ الحالي ديناميكياً
const today = new Date();
const fmt = (h, m = "00") => {
  const d = new Date(today);
  d.setHours(h, Number(m), 0, 0);
  return d.toISOString();
};

export const recentBookings = [
  { id: 1, team1: "النسور",    team2: "الصواعق",  phone: "07701000001", startTime: fmt(8),  endTime: fmt(9),  totalPrice: 25000, status: "confirmed",  note: "" },
  { id: 2, team1: "البراكين", team2: "الأبطال",  phone: "07701000003", startTime: fmt(9),  endTime: fmt(10), totalPrice: 25000, status: "confirmed",  note: "مباراة تدريبية" },
  { id: 3, team1: "الفهود",   team2: "الأسود",   phone: "07701000005", startTime: fmt(10), endTime: fmt(11), totalPrice: 25000, status: "completed",  note: "" },
  { id: 4, team1: "العقبان",  team2: "الرياح",   phone: "07701000007", startTime: fmt(11), endTime: fmt(12), totalPrice: 25000, status: "cancelled",  note: "عذر مفاجئ" },
];

export const teams = [
  { id: 1,  name: "النسور",      phone: "07701000001", captainName: "علي حسن",      logo: null },
  { id: 2,  name: "الصواعق",    phone: "07701000002", captainName: "محمد كريم",    logo: null },
  { id: 3,  name: "البراكين",   phone: "07701000003", captainName: "كرار جاسم",    logo: null },
  { id: 4,  name: "الأبطال",    phone: "07701000004", captainName: "أحمد علاء",    logo: null },
  { id: 5,  name: "الفهود",     phone: "07701000005", captainName: "مصطفى سعد",    logo: null },
  { id: 6,  name: "الأسود",     phone: "07701000006", captainName: "حيدر زيد",     logo: null },
  { id: 7,  name: "العقبان",    phone: "07701000007", captainName: "عمر فاضل",     logo: null },
  { id: 8,  name: "الرياح",     phone: "07701000008", captainName: "زياد منصور",   logo: null },
  { id: 9,  name: "الصقور",     phone: "07701000009", captainName: "باسم خالد",    logo: null },
  { id: 10, name: "الدروع",     phone: "07701000010", captainName: "نور الدين",    logo: null },
  { id: 11, name: "الذئاب",     phone: "07701000011", captainName: "سامر عادل",    logo: null },
  { id: 12, name: "التيتان",    phone: "07701000012", captainName: "لؤي سالم",     logo: null },
  { id: 13, name: "الأحرار",    phone: "07701000013", captainName: "وسام طارق",    logo: null },
  { id: 14, name: "الشياطين",   phone: "07701000014", captainName: "رياض مهند",    logo: null },
  { id: 15, name: "الغلاة",     phone: "07701000015", captainName: "جعفر حسين",    logo: null },
  { id: 16, name: "المجانين",   phone: "07701000016", captainName: "سيف قاسم",     logo: null },
];
