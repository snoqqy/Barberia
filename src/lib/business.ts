export const WHATSAPP_NUMBER = "5545988355865";
export const WHATSAPP_PHONE_DISPLAY = "+55 45 98835-5865";
export const BOOKING_MESSAGE = "Olá, quero reservar um horário";
export const whatsappLink = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(BOOKING_MESSAGE)}`;
export const INSTAGRAM_URL = "https://www.instagram.com/megajohn_barbershop/";
export const ADDRESS = "Rua Cassiano Ricardo, 568 — Vila Portes, Foz do Iguaçu - PR, 85865-050";
export const MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("Rua Cassiano Ricardo 568, Vila Portes, Foz do Iguaçu, 85865-050")}`;
export const REVIEWS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("Mega John Barber Shop Foz do Iguaçu")}`;

export const SERVICES = [
  { name: "Corte masculino", detail: "Tesoura ou máquina, com finalização", price: "R$ 45" },
  { name: "Degradê / Fade", detail: "Disfarçado na navalha", price: "R$ 50" },
  { name: "Barba", detail: "Desenho, toalha quente e navalha", price: "R$ 35" },
  { name: "Corte + barba", detail: "O combo completo", price: "R$ 70" },
  { name: "Pezinho", detail: "Acabamento entre um corte e outro", price: "R$ 15" },
  { name: "Sobrancelha", detail: "Alinhamento na navalha", price: "R$ 15" },
];

export const HOURS = [
  { days: "Segunda a sexta", time: "9h às 19h", closed: false },
  { days: "Sábado", time: "8h às 17h", closed: false },
  { days: "Domingo", time: "Fechado", closed: true },
];

export const PROMOS = [
  { title: "Terça e quarta do combo", detail: "Corte + barba com desconto no começo da semana.", price: "R$ 60", old: "R$ 70" },
  { title: "Combo completo", detail: "Corte + barba + sobrancelha. Sai renovado.", price: "R$ 80", old: "R$ 85" },
  { title: "Pai e filho", detail: "Dois cortes juntos, para o pai e o filho (até 12 anos).", price: "R$ 75", old: "R$ 90" },
  { title: "Clube Mega John", detail: "4 cortes por mês para quem não deixa o visual cair.", price: "R$ 150/mês", old: "R$ 180" },
];
