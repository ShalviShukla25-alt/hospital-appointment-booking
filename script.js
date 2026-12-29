// Mobile navigation and appointment request form
const menuButton = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");

menuButton.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(isOpen));
});

navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
  });
});

// Prevent selecting a date in the past.
const dateInput = document.querySelector("#appointment-date");
const today = new Date();
const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
  .toISOString()
  .slice(0, 10);
dateInput.min = localToday;

const form = document.querySelector("#appointment-form");
const message = document.querySelector("#form-message");

form.addEventListener("submit", (event) => {
  event.preventDefault();
  message.className = "form-message";

  if (!form.checkValidity()) {
    message.textContent = "Please complete all required fields with valid details.";
    message.classList.add("error");
    form.reportValidity();
    return;
  }

  const phone = form.elements.phone.value.trim();
  if (!/^[0-9]{10}$/.test(phone)) {
    message.textContent = "Please enter a valid 10-digit phone number.";
    message.classList.add("error");
    form.elements.phone.focus();
    return;
  }

  const selectedDate = new Date(`${dateInput.value}T00:00:00`);
  const chosenDepartment = form.elements.department.value;
  message.textContent = `Thank you, ${form.elements.name.value.trim()}! Your ${chosenDepartment} appointment request for ${selectedDate.toLocaleDateString("en-IN")} has been recorded in this demo.`;
  message.classList.add("success");
  form.reset();
  dateInput.min = localToday;
});

document.querySelector("#year").textContent = new Date().getFullYear();
