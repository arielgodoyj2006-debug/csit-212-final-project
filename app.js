const shopPhone = "+17325810701";
const bookedAppointments = new Set();

const form = document.querySelector("#bookingForm");
const dateInput = document.querySelector("#dateInput");
const timeInput = document.querySelector("#timeInput");
const serviceInput = document.querySelector("#serviceInput");
const statusTitle = document.querySelector("#statusTitle");
const statusMessage = document.querySelector("#statusMessage");
const ownerSms = document.querySelector("#ownerSms");
const nextSlot = document.querySelector("#nextSlot");

function pad(value) {
  return String(value).padStart(2, "0");
}

function formatTime(time) {
  const [hourText, minute] = time.split(":");
  const hour = Number(hourText);
  const period = hour >= 12 ? "PM" : "AM";
  const displayHour = hour % 12 || 12;
  return `${displayHour}:${minute} ${period}`;
}

function formatDate(dateValue) {
  const [year, month, day] = dateValue.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function isValidShopDay(dateValue) {
  const [year, month, day] = dateValue.split("-").map(Number);
  const weekday = new Date(year, month - 1, day).getDay();
  return weekday >= 1 && weekday <= 6;
}

function isValidShopTime(timeValue) {
  const [hour, minute] = timeValue.split(":").map(Number);
  const totalMinutes = hour * 60 + minute;
  const opens = 10 * 60;
  const lastStart = 19 * 60 + 30;
  return totalMinutes >= opens && totalMinutes <= lastStart && minute % 30 === 0;
}

function appointmentKey(dateValue, timeValue) {
  return `${dateValue}T${timeValue}`;
}

function setMinimumDate() {
  const today = new Date();
  dateInput.min = `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`;
}

function setNextSlot() {
  const now = new Date();
  let cursor = new Date(now);
  cursor.setMinutes(cursor.getMinutes() <= 30 ? 30 : 60, 0, 0);

  for (let i = 0; i < 14 * 48; i += 1) {
    const dateValue = `${cursor.getFullYear()}-${pad(cursor.getMonth() + 1)}-${pad(cursor.getDate())}`;
    const timeValue = `${pad(cursor.getHours())}:${pad(cursor.getMinutes())}`;
    if (isValidShopDay(dateValue) && isValidShopTime(timeValue)) {
      nextSlot.textContent = `${formatDate(dateValue).replace(/, 2026$/, "")} at ${formatTime(timeValue)}`;
      return;
    }
    cursor = new Date(cursor.getTime() + 30 * 60 * 1000);
  }
}

function updateStatus(title, message, smsBody = "") {
  statusTitle.textContent = title;
  statusMessage.textContent = message;

  if (smsBody) {
    ownerSms.href = `sms:${shopPhone}?&body=${encodeURIComponent(smsBody)}`;
    ownerSms.removeAttribute("aria-disabled");
  } else {
    ownerSms.href = `sms:${shopPhone}`;
    ownerSms.setAttribute("aria-disabled", "true");
  }
}

document.querySelectorAll("[data-service]").forEach((button) => {
  button.addEventListener("click", () => {
    serviceInput.value = button.dataset.service;
    document.querySelector("#book").scrollIntoView({ behavior: "smooth" });
  });
});

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = document.querySelector("#nameInput").value.trim();
  const phone = document.querySelector("#phoneInput").value.trim();
  const service = serviceInput.value;
  const date = dateInput.value;
  const time = timeInput.value;

  if (!isValidShopDay(date)) {
    updateStatus("Choose Monday through Saturday.", "The shop is closed on Sundays. Pick another date.");
    return;
  }

  if (!isValidShopTime(time)) {
    updateStatus(
      "Choose a valid time.",
      "Appointments must be between 10:00 AM and 8:00 PM, with start times every 30 minutes.",
    );
    return;
  }

  const key = appointmentKey(date, time);
  if (bookedAppointments.has(key)) {
    updateStatus("That slot is already booked.", "Please choose another 30-minute appointment time.");
    return;
  }

  bookedAppointments.add(key);

  const customerText = `Thank you for your business, ${name}. Your DNS Cutzz appointment for ${service} is confirmed for ${formatDate(date)} at ${formatTime(time)}. Please arrive 5 minutes early.`;
  const shopText = `New appointment: ${name}, ${phone}, ${service}, ${formatDate(date)} at ${formatTime(time)}. Customer confirmation: ${customerText}`;

  updateStatus(
    "Appointment confirmed.",
    customerText,
    shopText,
  );
});

setMinimumDate();
setNextSlot();
