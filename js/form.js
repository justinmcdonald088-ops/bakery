// North Star Bakery: contact form validation
// This file runs on the contact page, after preorder.js.

const form = document.querySelector("#preorder-form");
const cakeNoticeDays = 3;

// ---------- Helpers ----------

function getValue(name) {
  return form.elements[name].value.trim();
}

function isOrder() {
  return ["preorder", "event"].includes(getValue("request-type"));
}

function listHasCake() {
  return getList().some((item) => findProduct(item.id).category === "cakes");
}

// Returns midnight, a certain number of days from today
function dayFromToday(days) {
  const today = new Date();
  return new Date(today.getFullYear(), today.getMonth(), today.getDate() + days);
}

// "2026-12-30" becomes a date in the visitor's own time zone
function readDate(text) {
  const [year, month, day] = text.split("-").map(Number);
  return new Date(year, month - 1, day);
}

// ---------- Validation rules ----------
// Each check returns an error message, or an empty string if the field is fine.

function checkName() {
  return getValue("name").length < 2 ? "Please enter your name." : "";
}

function checkEmail() {
  const email = getValue("email");
  if (email === "") {
    return "Please enter your email so we can reply.";
  }
  const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  return pattern.test(email) ? "" : "That email does not look right. Try the format name@example.com.";
}

function checkPhone() {
  const phone = getValue("phone");
  return phone === "" || /^[0-9]{10}$/.test(phone) ? "" : "Use 10 digits with no spaces, such as 5555550142.";
}

function checkRequestType() {
  return getValue("request-type") === "" ? "Please choose a request type." : "";
}

function checkPickupDate() {
  if (!isOrder()) {
    return "";
  }
  const text = getValue("pickup-date");
  if (text === "") {
    return "Please choose a pickup date for your order.";
  }
  const date = readDate(text);
  if (date < dayFromToday(0)) {
    return "That date has already passed. Please choose a later one.";
  }
  if (date.getDay() === 1) {
    return "We are closed on Mondays. Please choose another day.";
  }
  if (listHasCake() && date < dayFromToday(cakeNoticeDays)) {
    return "Your list has a cake, so please give us at least " + cakeNoticeDays + " days of notice.";
  }
  return "";
}

function checkDetails() {
  const length = getValue("item-details").length;
  if (length < 10) {
    return "Please tell us a little more, using at least 10 characters.";
  }
  return length > 1000 ? "Please keep this under 1000 characters." : "";
}

const fieldRules = [
  { name: "name", errorId: "name-error", check: checkName },
  { name: "email", errorId: "email-error", check: checkEmail },
  { name: "phone", errorId: "phone-error", check: checkPhone },
  { name: "request-type", errorId: "request-type-error", check: checkRequestType },
  { name: "pickup-date", errorId: "pickup-date-error", check: checkPickupDate },
  { name: "item-details", errorId: "item-details-error", check: checkDetails }
];

// ---------- Showing feedback ----------

// Request type is a group of radio buttons, so this always returns an array
function getInputs(rule) {
  return Array.from(form.querySelectorAll('[name="' + rule.name + '"]'));
}

function validateField(rule) {
  const message = rule.check();
  const error = document.querySelector("#" + rule.errorId);
  error.textContent = message;
  error.hidden = message === "";
  getInputs(rule).forEach((input) => {
    if (message === "") {
      input.removeAttribute("aria-invalid");
    } else {
      input.setAttribute("aria-invalid", "true");
    }
  });
  return message === "";
}

function hasError(rule) {
  return !document.querySelector("#" + rule.errorId).hidden;
}

// Once an error is showing, check again as the visitor fixes it
function recheckErrors() {
  fieldRules.filter(hasError).forEach(validateField);
}

function showSuccess() {
  const message = document.querySelector("#form-success");
  message.textContent = "Thank you, " + getValue("name") + "! Your request is complete. This is a class project, so nothing was actually sent to a bakery.";
  message.hidden = false;
  message.focus();
}

function handleSubmit(event) {
  event.preventDefault();
  document.querySelector("#form-success").hidden = true;

  const invalidRules = fieldRules.filter((rule) => !validateField(rule));
  if (invalidRules.length > 0) {
    getInputs(invalidRules[0])[0].focus();
    return;
  }

  showSuccess();
  form.reset();
  clearList();
  document.querySelector("#list-notice").hidden = true;
}

// ---------- Using the saved preorder list ----------

function describeList(list) {
  return list.map((item) => item.quantity + " x " + findProduct(item.id).name).join("\n");
}

function fillFromList() {
  const list = getList();
  if (list.length === 0) {
    return;
  }
  form.elements["item-details"].value = describeList(list);
  form.elements["request-type"].value = "preorder";
  document.querySelector("#list-notice-count").textContent = countLabel(list.length);
  document.querySelector("#list-notice").hidden = false;
}

// ---------- Start ----------

function startForm() {
  form.noValidate = true; // use our messages instead of the browser's
  fillFromList();
  form.addEventListener("submit", handleSubmit);
  form.addEventListener("input", recheckErrors);
}

startForm();
