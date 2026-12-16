// Get the form elements
const orderForm = document.getElementById("order-form");
const customerName = document.getElementById("customer-name");
const menuItem = document.getElementById("menu-item");
const quantity = document.getElementById("quantity");
const totalPrice = document.getElementById("total-price");
const orderMessage = document.getElementById("order-message");
const submitButton = document.getElementById("submit-order");

const menuLinks = document.querySelectorAll(".select-link");

// Calculate the total price
function calculateTotal() {
    const selectedItem = menuItem.options[menuItem.selectedIndex];
    const price = Number(selectedItem.dataset.price);
    const amount = Number(quantity.value);

    return price * amount;
}

// Display the price in Japanese yen
function formatPrice(price) {
    return "¥" + price.toLocaleString("en-US");
}

// Update the total when the item or quantity changes
function updateTotal() {
    orderMessage.textContent = "";

    if (!quantity.checkValidity()) {
        totalPrice.textContent = "—";
        return;
    }

    const total = calculateTotal();
    totalPrice.textContent = formatPrice(total);
}

// Select an item directly from the menu
menuLinks.forEach(function(link) {
    link.addEventListener("click", function() {
        menuItem.value = link.dataset.item;
        updateTotal();
    });
});

// Listen for changes in the order form
menuItem.addEventListener("change", updateTotal);
quantity.addEventListener("input", updateTotal);

customerName.addEventListener("input", function() {
    orderMessage.textContent = "";
});

// Handle the demo order
orderForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = customerName.value.trim();
    const amount = Number(quantity.value);
    const selectedItem = menuItem.options[menuItem.selectedIndex];

    if (name === "") {
        orderMessage.textContent = "Please enter a sample name.";
        customerName.focus();
        return;
    }

    if (!quantity.checkValidity()) {
        orderMessage.textContent = "Please enter a quantity from 1 to 10.";
        quantity.focus();
        return;
    }

    const itemName = selectedItem.textContent.trim().split(" — ")[0];
    const total = calculateTotal();

    orderMessage.textContent =
        `Thank you, ${name}! Your demo order: ${amount} × ${itemName}. ` +
        `Total: ${formatPrice(total)}. No real order has been placed.`;
});

// Initialize the order form
updateTotal();
submitButton.disabled = false;
