const products = {
  classic: { name: "Classic", price: 5.5 },
  maple: { name: "Maple Pecan", price: 6.5 },
  berry: { name: "Berry", price: 6.5 },
};

const cart = new Map();
const deliveryFee = 3.5;
const taxRate = 0.0825;
const cartItems = document.querySelector("#cart-items");
const fulfillmentButtons = document.querySelectorAll("[data-fulfillment]");
const pickupField = document.querySelector("#pickup-field");
const deliveryField = document.querySelector("#delivery-field");
const deliveryAddress = document.querySelector("#delivery-address");
const fulfillmentNote = document.querySelector("#fulfillment-note");
const timeLabel = document.querySelector("#time-label");
const checkoutForm = document.querySelector("#checkout-form");
const checkoutStatus = document.querySelector("#checkout-status");
let fulfillment = "pickup";

if (!(cartItems instanceof HTMLElement) || !(pickupField instanceof HTMLElement) ||
    !(deliveryField instanceof HTMLElement) || !(deliveryAddress instanceof HTMLInputElement) ||
    !(fulfillmentNote instanceof HTMLElement) || !(timeLabel instanceof HTMLElement) ||
    !(checkoutForm instanceof HTMLFormElement) || !(checkoutStatus instanceof HTMLElement)) {
  throw new Error("The online ordering controls could not be found.");
}

function formatPrice(amount) {
  return `$${amount.toFixed(2)}`;
}

function renderCart() {
  cartItems.replaceChildren();

  if (cart.size === 0) {
    const emptyMessage = document.createElement("p");
    emptyMessage.className = "empty-cart";
    emptyMessage.textContent = "Your order is empty.";
    cartItems.append(emptyMessage);
  } else {
    cart.forEach((quantity, id) => {
      const product = products[id];
      const line = document.createElement("div");
      line.className = "cart-line";

      const name = document.createElement("span");
      name.className = "cart-line-name";
      name.textContent = product.name;

      const price = document.createElement("span");
      price.className = "cart-line-price";
      price.textContent = `${quantity} × ${formatPrice(product.price)}`;

      const controls = document.createElement("div");
      controls.className = "quantity-controls";

      const decreaseButton = document.createElement("button");
      decreaseButton.type = "button";
      decreaseButton.dataset.quantity = id;
      decreaseButton.dataset.change = "-1";
      decreaseButton.setAttribute("aria-label", `Remove one ${product.name}`);
      decreaseButton.textContent = "−";

      const count = document.createElement("span");
      count.textContent = String(quantity);
      count.setAttribute("aria-label", `${quantity} ordered`);

      const increaseButton = document.createElement("button");
      increaseButton.type = "button";
      increaseButton.dataset.quantity = id;
      increaseButton.dataset.change = "1";
      increaseButton.setAttribute("aria-label", `Add one ${product.name}`);
      increaseButton.textContent = "+";

      controls.append(decreaseButton, count, increaseButton);
      line.append(name, price, controls);
      cartItems.append(line);
    });
  }

  updateTotals();
}

function updateTotals() {
  const subtotal = Array.from(cart.entries()).reduce((sum, [id, quantity]) => {
    return sum + products[id].price * quantity;
  }, 0);
  const fee = fulfillment === "delivery" && subtotal > 0 ? deliveryFee : 0;
  const tax = subtotal * taxRate;

  document.querySelector("#subtotal").textContent = formatPrice(subtotal);
  document.querySelector("#delivery-fee").textContent = fee ? formatPrice(fee) : "Free";
  document.querySelector("#tax").textContent = formatPrice(tax);
  document.querySelector("#total").textContent = formatPrice(subtotal + fee + tax);
}

fulfillmentButtons.forEach((button) => {
  button.addEventListener("click", () => {
    fulfillment = button.dataset.fulfillment;
    fulfillmentButtons.forEach((option) => {
      const selected = option === button;
      option.classList.toggle("is-selected", selected);
      option.setAttribute("aria-pressed", String(selected));
    });

    const isDelivery = fulfillment === "delivery";
    pickupField.hidden = isDelivery;
    deliveryField.hidden = !isDelivery;
    deliveryAddress.disabled = !isDelivery;
    deliveryAddress.required = isDelivery;
    timeLabel.textContent = isDelivery ? "Delivery time" : "Pickup time";
    fulfillmentNote.textContent = isDelivery
      ? "Delivery is $3.50. Please enter your address."
      : "Pickup is free. Choose a bakery and we'll let you know when it is ready.";
    checkoutStatus.textContent = "";
    updateTotals();
  });
});

document.querySelectorAll("[data-add]").forEach((button) => {
  button.addEventListener("click", () => {
    const id = button.dataset.add;
    cart.set(id, (cart.get(id) || 0) + 1);
    checkoutStatus.textContent = "";
    renderCart();
  });
});

cartItems.addEventListener("click", (event) => {
  if (!(event.target instanceof HTMLButtonElement)) {
    return;
  }
  const { quantity: id, change } = event.target.dataset;
  if (!id || !change || !products[id]) {
    return;
  }

  const nextQuantity = (cart.get(id) || 0) + Number(change);
  if (nextQuantity <= 0) {
    cart.delete(id);
  } else {
    cart.set(id, nextQuantity);
  }
  checkoutStatus.textContent = "";
  renderCart();
});

checkoutForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (cart.size === 0) {
    checkoutStatus.textContent = "Add something to your order first.";
    document.querySelector("[data-add]").focus();
    return;
  }

  if (!checkoutForm.reportValidity()) {
    return;
  }

  checkoutStatus.textContent = `Thanks, ${checkoutForm.elements.namedItem("name").value}! Your fake order is ready. No payment was processed.`;
});

renderCart();
