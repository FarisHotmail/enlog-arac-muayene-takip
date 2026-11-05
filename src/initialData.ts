import { Vehicle } from './types';

export const INITIAL_VEHICLES: Omit<Vehicle, 'id'>[] = [
  {
    serialNo: "HL222587",
    plate: "35BAB828",
    driver: "ABDULLAH EKİNCİ",
    phone: "5510421047",
    inspectionDate: "2026-10-17",
    inspectionDayName: "Cumartesi",
    note: "16.10.2026 tarihine randevu alındı."
  },
  {
    serialNo: "HN244298",
    plate: "35BIU360",
    driver: "AHMET TAŞKIN",
    phone: "5385561909",
    inspectionDate: "2026-10-28",
    inspectionDayName: "Çarşamba",
    note: ""
  },
  {
    serialNo: "HM366973",
    plate: "34FUH567",
    driver: "İSA DERİN",
    phone: "5303057493",
    inspectionDate: "2026-11-06",
    inspectionDayName: "Cuma",
    note: ""
  },
  {
    serialNo: "HJ211197",
    plate: "34DRH269",
    driver: "0",
    phone: "Bulunamadı",
    inspectionDate: "2026-12-21",
    inspectionDayName: "Pazartesi",
    note: ""
  },
  {
    serialNo: "HN244436",
    plate: "35BJM157",
    driver: "FATİH TOPBAŞ",
    phone: "5326089972",
    inspectionDate: "2026-12-28",
    inspectionDayName: "Pazartesi",
    note: ""
  },
  {
    serialNo: "HM311117",
    plate: "35AZE205",
    driver: "BEKİR DEMİR",
    phone: "5330514995",
    inspectionDate: "2027-01-05",
    inspectionDayName: "Salı",
    note: ""
  },
  {
    serialNo: "HR093103",
    plate: "35CJK024",
    driver: "ZİYA İLHAN ÇAPANOĞLU",
    phone: "5448381793",
    inspectionDate: "2027-01-18",
    inspectionDayName: "Pazartesi",
    note: ""
  },
  {
    serialNo: "HJ211269",
    plate: "35BKY111",
    driver: "METİN ZEYTUNOĞLU",
    phone: "5300977712",
    inspectionDate: "2027-01-19",
    inspectionDayName: "Salı",
    note: ""
  },
  {
    serialNo: "HP065141",
    plate: "35EN914",
    driver: "YASİN ABALI",
    phone: "5010695321",
    inspectionDate: "2027-01-19",
    inspectionDayName: "Salı",
    note: ""
  },
  {
    serialNo: "HM691011",
    plate: "35CJH035",
    driver: "HALİL OZAR",
    phone: "5462019265",
    inspectionDate: "2027-01-29",
    inspectionDayName: "Cuma",
    note: ""
  },
  {
    serialNo: "IM411782",
    plate: "35DBH445",
    driver: "ALİŞAN AKTAŞ",
    phone: "5436194901",
    inspectionDate: "2027-02-03",
    inspectionDayName: "Çarşamba",
    note: ""
  },
  {
    serialNo: "HN243899",
    plate: "35BLD792",
    driver: "MUSTAFA AKA",
    phone: "5326682575",
    inspectionDate: "2027-02-12",
    inspectionDayName: "Cuma",
    note: ""
  },
  {
    serialNo: "HJ211053",
    plate: "34GHU735",
    driver: "CENGİZ ALICI",
    phone: "5445763431",
    inspectionDate: "2027-02-16",
    inspectionDayName: "Salı",
    note: ""
  },
  {
    serialNo: "HN243900",
    plate: "35BKY107",
    driver: "BATUHAN TELLİ",
    phone: "5457851801",
    inspectionDate: "2027-02-17",
    inspectionDayName: "Çarşamba",
    note: ""
  },
  {
    serialNo: "HR293065",
    plate: "35CJR341",
    driver: "İBRAHİM TALBU",
    phone: "5436648976",
    inspectionDate: "2027-02-19",
    inspectionDayName: "Cuma",
    note: ""
  },
  {
    serialNo: "HN354202",
    plate: "35BVH361",
    driver: "İBRAHİM KOCAMAN",
    phone: "5365689832",
    inspectionDate: "2027-02-20",
    inspectionDayName: "Cumartesi",
    note: ""
  },
  {
    serialNo: "HR294043",
    plate: "35BKR692",
    driver: "MEHMET TOKU",
    phone: "5455702296",
    inspectionDate: "2027-02-24",
    inspectionDayName: "Çarşamba",
    note: ""
  },
  {
    serialNo: "HM310155",
    plate: "34GHK293",
    driver: "EMRE YILDIZ",
    phone: "5076280398",
    inspectionDate: "2027-03-03",
    inspectionDayName: "Çarşamba",
    note: ""
  },
  {
    serialNo: "HR030032",
    plate: "35EN941",
    driver: "UMUT CABBAR KESKİN",
    phone: "5334592762",
    inspectionDate: "2027-03-27",
    inspectionDayName: "Cumartesi",
    note: ""
  },
  {
    serialNo: "HR294044",
    plate: "34CUS782",
    driver: "MUSTAFA ELMAS",
    phone: "5321727651",
    inspectionDate: "2027-06-05",
    inspectionDayName: "Cumartesi",
    note: ""
  },
  {
    serialNo: "HN354272",
    plate: "35CJG912",
    driver: "KAYHAN DALKILIÇ",
    phone: "5378106978",
    inspectionDate: "2027-08-09",
    inspectionDayName: "Pazartesi",
    note: ""
  },
  {
    serialNo: "HJ211470",
    plate: "34FZV922",
    driver: "MUSTAFA BECERİKLİ",
    phone: "5415244696",
    inspectionDate: "2027-08-24",
    inspectionDayName: "Salı",
    note: ""
  },
  {
    serialNo: "HS995548",
    plate: "34FPT548",
    driver: "SERDAL AKÇIL",
    phone: "5414218182",
    inspectionDate: "2027-08-26",
    inspectionDayName: "Perşembe",
    note: ""
  },
  {
    serialNo: "HJ442411",
    plate: "35AVH950",
    driver: "YASİN YILDIRIM",
    phone: "5437939418",
    inspectionDate: "2027-08-27",
    inspectionDayName: "Cuma",
    note: ""
  },
  {
    serialNo: "HJ211417",
    plate: "35CBR607",
    driver: "ŞEREF ŞEKER",
    phone: "5438976027",
    inspectionDate: "2027-08-27",
    inspectionDayName: "Cuma",
    note: ""
  },
  {
    serialNo: "HK403172",
    plate: "35HY255",
    driver: "METİN EYİ",
    phone: "5443536311",
    inspectionDate: "2027-08-27",
    inspectionDayName: "Cuma",
    note: ""
  },
  {
    serialNo: "HN243901",
    plate: "35BHF347",
    driver: "MUZAFFER DAMCI",
    phone: "5065845202",
    inspectionDate: "2027-09-10",
    inspectionDayName: "Cuma",
    note: ""
  },
  {
    serialNo: "HN243902",
    plate: "35BHF355",
    driver: "MEHMET REŞAT ÇAYIR",
    phone: "5444172287",
    inspectionDate: "2027-09-22",
    inspectionDayName: "Çarşamba",
    note: ""
  },
  {
    serialNo: "HK403166",
    plate: "35HY254",
    driver: "OĞUZHAN KARATAŞ",
    phone: "5424805122",
    inspectionDate: "2027-09-22",
    inspectionDayName: "Çarşamba",
    note: ""
  },
  {
    serialNo: "HJ211200",
    plate: "35AZF200",
    driver: "0",
    phone: "Bulunamadı",
    inspectionDate: "2027-10-06",
    inspectionDayName: "Çarşamba",
    note: ""
  }
];
