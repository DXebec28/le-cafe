const addButtons = Array.from(document.querySelectorAll(".add-to-cart"));
const cartItems = document.getElementById("cart-items");
const cartCount = document.getElementById("cart-count");
const cartStatus = document.getElementById("cart-status");
const emptyCart = document.getElementById("empty-cart");
const totalPrice = document.getElementById("total-price");
const clearButton = document.getElementById("clear-cart");
const orderForm = document.getElementById("order-form");
const customerName = document.getElementById("customer-name");
const orderMessage = document.getElementById("order-message");
const submitButton = document.getElementById("submit-order");

const storageKey = "le-cafe-cart";
let cart = [];

// Save the cart
function saveCart() {
    try {
        localStorage.setItem(storageKey, JSON.stringify(cart));
    } catch (error) {
        console.warn("Could not save cart.", error);
    }
}

// Load the saved cart
function loadCart() {
    try {
        const savedCart = JSON.parse(localStorage.getItem(storageKey));

        if (!Array.isArray(savedCart)) {
            return;
        }

        savedCart.forEach(function(item) {
            if (!item || !Number.isSafeInteger(item.quantity) || item.quantity < 1) {
                return;
            }

            const product = addButtons.find(function(button) {
                return button.dataset.name === item.name;
            });

            if (product) {
                cart.push({
                    name: product.dataset.name,
                    price: Number(product.dataset.price),
                    quantity: item.quantity
                });
            }
        });
    } catch (error) {
        console.warn("Could not load cart.", error);
    }
}

// Format prices in Japanese yen
function formatPrice(price) {
    return "¥" + price.toLocaleString("en-US");
}

// Add a product or increase its quantity
function addToCart(name, price) {
    const existingItem = cart.find(function(item) {
        return item.name === name;
    });

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            name: name,
            price: price,
            quantity: 1
        });
    }

    renderCart();
}

// Change the quantity
function changeQuantity(item, amount) {
    item.quantity += amount;

    if (item.quantity <= 0) {
        removeItem(item);
    } else {
        renderCart();
    }
}

// Remove an item
function removeItem(item) {
    const index = cart.indexOf(item);

    if (index !== -1) {
        cart.splice(index, 1);
    }

    renderCart();
}

// Calculate the total
function calculateTotal() {
    let total = 0;

    cart.forEach(function(item) {
        total += item.price * item.quantity;
    });

    return total;
}

// Create cart control buttons
function createButton(text, label, action) {
    const button = document.createElement("button");

    button.type = "button";
    button.textContent = text;
    button.setAttribute("aria-label", label);
    button.addEventListener("click", action);

    return button;
}

// Restore keyboard focus after updating the cart
function restoreCartFocus(label) {
    const buttons = Array.from(cartItems.querySelectorAll("button"));

    const sameButton = buttons.find(function(button) {
        return button.getAttribute("aria-label") === label;
    });

    if (sameButton) {
        sameButton.focus();
    } else if (buttons.length > 0) {
        buttons[0].focus();
    } else {
        addButtons[0].focus();
    }
}

// Display the cart
function renderCart() {
    const activeButton = document.activeElement;
    let focusLabel = null;

    if (cartItems.contains(activeButton)) {
        focusLabel = activeButton.getAttribute("aria-label");
    }

    cartItems.innerHTML = "";
    orderMessage.textContent = "";

    let itemCount = 0;

    cart.forEach(function(item) {
        itemCount += item.quantity;

        const row = document.createElement("li");
        row.className = "cart-item";

        const name = document.createElement("h4");
        name.textContent = item.name;

        const details = document.createElement("div");
        details.className = "cart-item-details";

        const price = document.createElement("p");
        price.textContent =
            formatPrice(item.price) + " × " + item.quantity;

        const subtotal = document.createElement("strong");
        subtotal.className = "cart-subtotal";
        subtotal.textContent =
            formatPrice(item.price * item.quantity);

        details.append(price, subtotal);

        const controls = document.createElement("div");
        controls.className = "cart-controls";

        const decreaseButton = createButton(
            "−",
            "Decrease " + item.name,
            function() {
                changeQuantity(item, -1);
            }
        );

        const quantity = document.createElement("span");
        quantity.textContent = item.quantity;

        const increaseButton = createButton(
            "+",
            "Increase " + item.name,
            function() {
                changeQuantity(item, 1);
            }
        );

        const removeButton = createButton(
            "Remove",
            "Remove " + item.name,
            function() {
                removeItem(item);
            }
        );

        removeButton.className = "remove-button";

        controls.append(
            decreaseButton,
            quantity,
            increaseButton,
            removeButton
        );

        row.append(name, details, controls);
        cartItems.appendChild(row);
    });

    const total = calculateTotal();

    totalPrice.textContent = formatPrice(total);
    cartCount.textContent = itemCount;

    if (cart.length === 0) {
        emptyCart.hidden = false;
        cartStatus.textContent = "Your cart is empty.";
        submitButton.disabled = true;
        clearButton.disabled = true;
    } else {
        emptyCart.hidden = true;

        const itemLabel = itemCount === 1 ? " item" : " items";

        cartStatus.textContent =
            itemCount + itemLabel + " in cart · " + formatPrice(total);

        submitButton.disabled = false;
        clearButton.disabled = false;
    }

    saveCart();

    if (focusLabel !== null) {
        restoreCartFocus(focusLabel);
    }
}

// Add products from the menu
addButtons.forEach(function(button) {
    button.addEventListener("click", function() {
        const name = button.dataset.name;
        const price = Number(button.dataset.price);

        addToCart(name, price);
    });

    button.disabled = false;
});

// Clear the cart
clearButton.addEventListener("click", function() {
    cart = [];
    renderCart();
    addButtons[0].focus();
});

customerName.addEventListener("input", function() {
    orderMessage.textContent = "";
});

// Preview the demo order
orderForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = customerName.value.trim();

    if (cart.length === 0) {
        orderMessage.textContent = "Please add something to your cart.";
        return;
    }

    if (name === "") {
        orderMessage.textContent = "Please enter a sample name.";
        customerName.focus();
        return;
    }

    const total = calculateTotal();

    orderMessage.textContent =
        "Thank you, " + name + "! Your demo order total is " +
        formatPrice(total) + ". No real order has been placed.";
});

// Load the cart when the page opens
loadCart();
renderCart();
