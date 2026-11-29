const url = `https://dummyjson.com/products?limit=100`;

document.addEventListener("DOMContentLoaded", () => {
    
    let shoppingCart = retrieveStorage();
    let itemsInCart = 0;
    let cartDollarValue = 0;

    //Handling Data from URL
    let products = [];
    //Retrieve from local storage
    const localProducts = JSON.parse(localStorage.getItem("products"));
    if (localProducts) {
        products = localProducts;
        populateCategories(products);
        displayProducts(products);
        displayProducts(products.slice(0, 4), "featuredProducts")
    } else {
        //retrieve the data from web API. Slice method learnt from https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/slice
        fetch(url)
            .then( response => {
                if (response.ok) {
                    return response.json();
                } else {
                    return Promise.reject({
                        status: response.status,
                        statusText: response.statusText
                    });
                }
            })
            .then(data => {
                console.log(data);
                //store data from products
                products = data.products;
                //save fetrched data in local storage
                localStorage.setItem("products", JSON.stringify(products));
                populateCategories(products);
                displayProducts(products);
                displayProducts(products.slice(0, 4), "featuredProducts")
            })
            .catch(err => console.error("URL Fetch Failed: ", err));
    }
    //End of handling data

    // retrieve from storage or return empty array if doesn't exist
    function retrieveStorage() {
        return JSON.parse(localStorage.getItem('shoppingCart')) || [];
    }

    // update storage with revised collection
    function updateStorage() {
        localStorage.setItem('shoppingCart', JSON.stringify(shoppingCart));
    }

    // removes collection from storage
    function removeStorage() {
        localStorage.removeItem('shoppingCart');
    }

    //Swapping different views
    function showView(selectedView) {
        // Hide all the views except homeview (homeview is starting page)
        const views = document.querySelectorAll(".view");
        for (let eachView of views) {
            eachView.classList.add("hidden");
        }

        // Reveal the view that is clicked
        const revealView = document.querySelector("#" + selectedView);
        revealView.classList.remove("hidden");
    }

    //Adding Event Listeners to header navigation bar for LOGO, HOME, BROWSE, CART
    document.querySelector("#linkLogo").addEventListener("click", () => {
        showView("homeView");
    });
    //HOME view
    document.querySelector("#linkHome").addEventListener("click", () => {
        showView("homeView");
    });
    //BROWSE view
    document.querySelector("#linkBrowse").addEventListener("click", () => {
        showView("browseView");
    });
    //SHOPPING CART view
    document.querySelector("#linkCart").addEventListener("click", () => {
        showView("shoppingCartView");
        displayShoppingCart();

    });

    // Event listener for Shop Now button
    document.querySelector("#shopNowBtn").addEventListener("click", () => {
        showView("browseView");
    });
    
    // shopping cart shipping and summary
    const method = document.querySelector("#shippingMethod");
    const dest = document.querySelector("#shippingDest");
    method.addEventListener("change", calcTotal);
    dest.addEventListener("change", calcTotal);
    
    // checkout button handling
    document.querySelector("#checkoutBtn").addEventListener("click", () => {
        // checks if user selected shipping choices
        if (method.value === "" || dest.value === "") {
            snackBarHandler("Please choose a shipping method and destination.")
            return;
        }
        shoppingCart = [];
        removeStorage();       
        shoppingCart.splice(0, shoppingCart.length);
        itemsInCart = 0;
        cartDollarValue = 0;
        method.value = "";
        dest.value = "";
        displayShoppingCart();
        calcTotal();
        snackBarHandler("Thank you! Your order has been placed.");
        showView("homeView")
    })

    //About Us Dialog/Popup - Adding popup and close
    const aboutBtn = document.querySelector("#about");

    document.querySelector("#linkAbout").addEventListener("click", () => {
        aboutBtn.showModal();
    });

    document.querySelector("#closeAbout").addEventListener("click", () => {
        aboutBtn.close();
    });

    //function to display the prodcuts in the Browse view, with name, price, image, and + cart button
    function displayProducts(products, targetID = "products") {
        //Target HTML element of id=products
        const productSquare = document.querySelector("#"+ targetID);
        productSquare.replaceChildren();

        //looping through products 
        for (let eachProduct of products) {
            //Main cards
            const card = document.createElement("div");
            card.classList.add("product-card");

            //Title
            const title = document.createElement("p");
            title.textContent = eachProduct.title;

            //Price to 2 decimal points
            const price = document.createElement("p");
            price.textContent = "$" + eachProduct.price.toFixed(2);

            //Thumbnail image
            const img = createThumbnail(eachProduct.thumbnail, eachProduct.title);
            img.dataset.id = eachProduct.id;

            //Add to Cart button
            const btn = document.createElement("button");
            btn.textContent = "+";
            btn.dataset.id = eachProduct.id;

            //Adding details to each card
            card.appendChild(img);
            card.appendChild(title);
            card.appendChild(price);
            card.appendChild(btn);

            //Adding each card into productSquare
            productSquare.appendChild(card);
        }
    }

    //function to dynamically populate the categories list in Browse View
    function populateCategories(productList) {
        const categoryList = document.querySelector("#categoryFilter");
        categoryList.replaceChildren();

        //Check for duplicate categories and only add new ones
        const categories = [];
        for (let eachProduct of productList) {
            if(!duplicateCheck(categories, eachProduct.category)){
                categories.push(eachProduct.category);
            }
        } 
        //generate a li for each category 
        for (let eachCat of categories) {
            const li = document.createElement("li");

            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.name = "category";
            checkbox.value = eachCat;

            const span = document.createElement("span");
            span.textContent = " " + eachCat;

            li.appendChild(checkbox);
            li.appendChild(span);
            categoryList.appendChild(li);
        }
    }
   
    // helper function to sort the passed in array by name, price, or category
    function sortProducts(productArray) {
        const sortOptions = document.querySelector("#sortOptions").value;
        productArray.sort((a, b) => {
            //sorting by name
            if (sortOptions == "name") {
                if (a.title.toLowerCase() < b.title.toLowerCase()) {
                    return -1;
                } else if (a.title.toLowerCase() > b.title.toLowerCase()) {
                    return 1;
                } else {
                    return 0;
                }
            //sorting by price    
            } else if (sortOptions == "price") {
                if (a.price < b.price) {
                    return -1;
                } else if (a.price > b.price) {
                    return 1;
                } else {
                    return 0;
                }
            //sorting by category    
            } else if (sortOptions == "category") {
                if (a.category < b.category) {
                    return -1;
                } else if (a.category > b.category) {
                    return 1;
                } else {
                    return 0;
                }
            }
        });
    }

    //function to filter products with name, category, rating, price
    function filterProducts() {
        //NAME - take name input and converts it to lower caser to be checked against later
        const nameText = document.querySelector("#nameFilter").value.toLowerCase();
        //CATEGORY - check the category(s) selected by the user and push them into a categories array
        const selectedCategories = [];
        const categoryBoxes = document.querySelectorAll("#categoryFilter input");
        for (let eachBox of categoryBoxes) {
            if (eachBox.checked) {
                selectedCategories.push(eachBox.value);
            }
        }
        //RATING - check the rating(s) selected by the user and push them into a ratings array
        const selectedRatings = [];
        const ratingBoxes = document.querySelectorAll("#ratingFilter input");
        for (let eachBox of ratingBoxes) {
            if (eachBox.checked) {
                selectedRatings.push(Number(eachBox.value));
            }
        }
        //PRICE - check price input to select if over/under is checked and the respective number to be over/under
        const underChecked = document.querySelector("#underCheck").checked;
        const underPrice = Number(document.querySelector("#underPrice").value);
        const overChecked = document.querySelector("#overCheck").checked;
        const overPrice = Number(document.querySelector("#overPrice").value);

        //check every product against the chosen filters and push them into a filteredProducts array
        const filteredProducts = [];
        for (let eachProduct of products) {
           // Name check
            let nameMatch = true;
            if (nameText) {
                nameMatch = eachProduct.title.toLowerCase().includes(nameText);
            }
            //Category check
            let categoryMatch = true;
            //checks if a category has been selected
            if (selectedCategories.length > 0) {
                categoryMatch = duplicateCheck(selectedCategories, eachProduct.category);
            }
            //Rating check
            let ratingMatch = true;
            //checeks if a rating has been selected
            if (selectedRatings.length > 0) {
                let roundedRating = Math.round(eachProduct.rating);
                ratingMatch = duplicateCheck(selectedRatings, roundedRating);
            }
            //Price check
            let priceMatch = true; 
            //Under price is selected and checks if price is under desired price
            if (underChecked && underPrice > 0 && eachProduct.price >= underPrice){
                priceMatch = false
            }
            //Over price is selected and checks if price is over desired price
            if (overChecked && overPrice > 0 && eachProduct.price <= overPrice) {
                priceMatch = false;
            }
            //Keep product if it matches all checks and add it to filteredProducts array to be displayed later
            if (nameMatch && categoryMatch && ratingMatch && priceMatch) {
                filteredProducts.push(eachProduct);
            }
        }

        //Hide or display noMatchesMsg if there is a match or not
        //noMatchesMsg starts off as hidden
        const noMatchesMsg = document.querySelector("#noMatchesMsg");
        if (filteredProducts.length == 0) {
            noMatchesMsg.classList.remove("hidden");
        } else {
            noMatchesMsg.classList.add("hidden");
        }

        sortProducts(filteredProducts);
        displayProducts(filteredProducts);
    }

    //adding change eventListener to the filters in Browse View
    const filter = document.querySelector("#filter");
    filter.addEventListener("change", filterProducts);
    //adding change eventListener to the drop down sort in Browse View
    const sortOptions = document.querySelector("#sortOptions"); 
    sortOptions.addEventListener("change", filterProducts);

    //adding click eventListener to the Clear All button for filters in Browse View
    const clearFiltersBtn = document.querySelector("#clearFiltersBtn");
    //click will clear name, catergory, ratings, and price filter
    // #nameFilter - #categoryFilter input - #ratingFilter input 
    // PRICE: #underCheck - #overCheck - #underPrice - #overPrice
    clearFiltersBtn.addEventListener("click", () => {
        //clear NAME
        const name = document.querySelector("#nameFilter");
        name.value = "";
        //clear CATEGORY
        const category = document.querySelectorAll("#categoryFilter input");
        category.forEach(p => p.checked = false);
        //clear RATING
        const rating = document.querySelectorAll("#ratingFilter input")
        rating.forEach(p => p.checked = false);
        //clear all PRICE
        document.querySelector("#underCheck").checked = false;
        document.querySelector("#overCheck").checked = false;
        document.querySelector("#underPrice").value = "";
        document.querySelector("#overPrice").value = "";

        //filter products again after clearing filters;
        filterProducts();
    });

    //Using delegation to handle click events for productSquare and featureProducts
    const productSquare = document.querySelector("#products")
    const featuredProducts = document.querySelector("#featuredProducts");
    productSquare.addEventListener("click", productClick);
    featuredProducts.addEventListener("click", productClick);

    // Function to handle clicking on products
    function productClick(e) {
        //Verify user has clicked on image 
        if (e.target && e.target.nodeName === "IMG") {
            //  {"id": 1,}
            const clickedId = Number(e.target.dataset.id);
            const match = products.find(p => p.id === clickedId);
            if (match) {
                //Show single product information
                showSingleProduct(match);
                showView("singleProductView");
            }
        }

        //Verify user has clicked on a button
        if (e.target && e.target.nodeName === "BUTTON") {
            const clickedId = Number(e.target.dataset.id);
            // alert("Add to cart product ID: " + clickedId);
            const match = products.find(p => p.id === clickedId);
            if (match) {
                updateItemInfo(match, 1);
            }
        }
    }
    
    //Displaying Single Product View using mostly JS and minimal HTML
    function showSingleProduct(product) {
        //show singleView and remove any children elements to only show a single product at a time, otherwise kept showing multiple items
        const singleView = document.querySelector("#singleProductView");
        //google says replaceChildren() is a safer way of doing innerHTML = "" to clear old products
        singleView.replaceChildren();

        //Main product imagge(first one in array)
        const image = document.createElement("img");
        image.src = product.images[0];
        image.alt = product.title;

        // Append breadcrumb navigation to top
        singleView.appendChild(createBreadcrumbNav(product));
        // Append image to singleProductView
        singleView.appendChild(image);
        // Append product details to singleProductView
        singleView.appendChild(createSingleProductDetails(product));
        //Append Add to Cart button and box
        singleView.appendChild(createAddToCart(product));
        //Append tab system to let user display either specifications or reviews
        singleView.appendChild(createTabs(product));
    }

    function createBreadcrumbNav(product){
        const breadcrumbBox = document.createElement("p");
        breadcrumbBox.textContent = `Home > ${product.category} > ${product.title}`;
        return breadcrumbBox;
    }

    //Function to create all details required for a single product and returning them as singleProductsDetails to be appended to singleProductView
    function createSingleProductDetails(product) {
        const singleProductsDetails = document.createElement("div");

        //Product title
        const title = document.createElement("h3");
        title.textContent = product.title;
        //Price
        const price = document.createElement("p");
        price.textContent = "$" + product.price.toFixed(2);

        //SKU 
        const sku = document.createElement("p");
        sku.style.fontSize = "70%";
        sku.textContent = "SKU: " + product.sku 
        
        //Calling createRating function to create stars 
        const rating = document.createElement("p");
        rating.textContent = "Rating: " + createRating(product.rating) + " " + product.rating;

        //Tags - displayed as boxes
        const tagsElement = document.createElement("div");
        tagsElement.classList.add("tags")
        for (let eachTag of product.tags) {
            const box = document.createElement("div");
            box.classList.add("tag");
            box.textContent = eachTag
            tagsElement.appendChild(box);
        }

        //Stock of product
        const stock = document.createElement("div");
        if(product.stock > 0){
            stock.textContent = "In Stock: " + product.stock;
        } else {
            stock.textContent = "Out of Stock - Sorry";
        }

        //Product desciption
        const productDescription = document.createElement("p");
        productDescription.id = "singleProductDescription";
        productDescription.textContent = product.description;

        //Creating array of all elements to be added to singleProductsDetails and adding them
        const singleProductViewElements = [title, price, sku, rating, tagsElement, stock, productDescription];
        for(let eachElement of singleProductViewElements){
            singleProductsDetails.appendChild(eachElement);
        }

        return singleProductsDetails;
    }

    
    //One cart item function
    function CartItem(id, title, price, quantity, thumbnail){
      this.id = id;
      this.title = title;
      this.price = price;
      this.quantity = quantity;
      this.thumbnail = thumbnail;
   }

    //Function to add product to cart
    function createAddToCart(product){
        //main cart container
        const cart = document.createElement("div");

        const quantityLabel = document.createElement("label");
        quantityLabel.textContent = "Quantity ";
        //quantity input type is number and defaulted to 1
        const quantityInput = document.createElement("input");
        quantityInput.type = "number";
        quantityInput.min = 1;
        quantityInput.value = 1;
        //creating add to cart button
        const addToCartBtn = document.createElement("button");
        addToCartBtn.textContent = "+ Add to Cart";

        //add to cart button event listener
        addToCartBtn.addEventListener("click", () =>{
            let addedQuantity = Number(quantityInput.value);
            updateItemInfo(product, addedQuantity);
        })
        cart.appendChild(quantityLabel);
        cart.appendChild(quantityInput);
        cart.appendChild(addToCartBtn);
        
        return cart;
    } 
    
    // function that handles adding quantity, price, total items 
    function updateItemInfo(product, quantity){
        //check if item is in shopping cart to prevent duplicate items in cart
        let foundItem = null;
        for(let eachItem of shoppingCart){
            if(eachItem.id == product.id){
                foundItem = eachItem;
                break;
            }
        }
        //if item in cart, increase quantity respectively, otherwise create item and add
        if(foundItem){
            foundItem.quantity += quantity;
        } else{
            const newItem = new CartItem(product.id, product.title, product.price, quantity, product.thumbnail);
            shoppingCart.push(newItem);
        }
        updateStorage();

        //increse items and dollar value - a running global variable
        itemsInCart += quantity;
        cartDollarValue += product.price * quantity;
        //updating the number by cart in the header
        const cartCounter = document.querySelector("#cartCounter");
        cartCounter.textContent = itemsInCart;

        displayShoppingCart();
        snackBarHandler(`You've added ${quantity} ${product.title} to the cart!`);
    }


    //function to show a message (5s) to user displaying what they've added to the cart
    function snackBarHandler(message){
        const bar = document.querySelector("#snackbar");
        bar.textContent = message;
        bar.classList.remove("hidden");
        //hide snackbar after 5 seconds
        setTimeout(() => {
            bar.classList.add("hidden");
        }, 5000);
    }


    //function to create specifications box
    //weight(lbs), dimensions(cm), warranty, shipping, return policy
    function createSpecifications(product){
        const specBox = document.createElement("div");

        const weight = document.createElement("p");
        weight.textContent = "Weight: " + product.weight + "lbs";

        const dimensions = document.createElement("p");
        dimensions.textContent = `Width:${product.dimensions.width}cm x Height:${product.dimensions.height}cm x Depth:${product.dimensions.depth}cm`;
        
        const warranty = document.createElement("p");
        warranty.textContent = "Warranty: " + product.warrantyInformation;

        const shippingInfo = document.createElement("p");
        shippingInfo.textContent = "Shipping: " + product.shippingInformation;

        const returnPolicy = document.createElement("p");
        returnPolicy.textContent = "Return Policy: " + product.returnPolicy;

        //adding all specification elements and appending to main specBox
        const specElements = [weight, dimensions, warranty, shippingInfo, returnPolicy];
        for(let eachItem of specElements){
            specBox.appendChild(eachItem);
        }
        return specBox;
    }

    //function to create reviews box
    //rating(stars), comment, date(in time order, reviewer name in scrollable list)
    function createReviews(product){
        const reviewBox = document.createElement("div");

        //looping through each reviewer and extracting each name, email, date, comment, rating
        //and generating their respective elements
        for (let eachItem of product.reviews) {
            const commentBox = document.createElement("div");
            //Reviewer's naem and email
            const reviewerDetails = document.createElement("h4");
            reviewerDetails.textContent = `${eachItem.reviewerName} Email: ${eachItem.reviewerEmail}`;
            
            //creating date element and formatting according to Intl.DateTimeFormat

            const date = document.createElement("p");
            let getDate = new Date(eachItem.date);
            date.textContent = getDate.toLocaleDateString();

            //Calling createRating function to create stars for each reviewer
            const rating = document.createElement("p");
            rating.textContent = "Rating: " + createRating(eachItem.rating) + " " + eachItem.rating;
            //Reviewer comment 
            const comment = document.createElement("p");
            comment.textContent = eachItem.comment;
            comment.style.fontSize = "80%";

            commentBox.appendChild(reviewerDetails);
            commentBox.appendChild(date);
            commentBox.appendChild(rating);
            commentBox.appendChild(comment)

            reviewBox.appendChild(commentBox);
        }
        return reviewBox;

    }

    //Function to create tab system to alternate display specifications or reviews
    function createTabs(product) {
        const tabs = document.createElement("div");

        //creating Specifications button
        const specBtn = document.createElement("button");
        specBtn.type = "button";
        specBtn.textContent = "Specifications";
        //creating Reviews button
        const reviewBtn = document.createElement("button");
        reviewBtn.type = "button";
        reviewBtn.textContent = "Reviews";

        //creating specification and review box and hiding both
        const specBox = createSpecifications(product);
        const reviewBox = createReviews(product);
        reviewBox.classList.add("hidden");

        //if Specifications is clicked, show Specifications
        specBtn.addEventListener("click", () => {
            specBox.classList.remove("hidden");
            reviewBox.classList.add("hidden");
        });

        //if Reviews is clicked, show Reviews
        reviewBtn.addEventListener("click", () => {
            reviewBox.classList.remove("hidden");
            specBox.classList.add("hidden");
        });

        tabs.appendChild(specBtn);
        tabs.appendChild(reviewBtn);
        tabs.appendChild(specBox);
        tabs.appendChild(reviewBox);

        return tabs;
    }

    // helper function to create stars based on a rating, rounded to nearest whole number
    function createRating(rating) {
        const ratingRounded = Math.round(rating);
        let stars = "";
        for (let i = 0; i < 5; i++) {
            if (i < ratingRounded) {
                stars += "★"
            } else {
                stars += "☆";
            }
        }
        return stars;
    }
    // helper function to check if an item is in an array
    function duplicateCheck(array, item){
        for(let eachItem of array){
            if(eachItem == item){
                return true;
            }
        }
        return false;

    }

    // helper function to create list <span> element
    function createSpan(content, className) {
        const span = document.createElement("span");
        span.appendChild(content);
        if (className) span.className = className;
        return span;
    }

    // helper function to create delete <button> element
    function createDeleteBtn(className) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.textContent = "-"
        if (className) btn.className = className;
        return btn;
    }

    // helper function to create thumbnail <img> element
    function createThumbnail(src, alt) {
        const img = document.createElement("img");
        img.src = src;
        img.alt = alt;
        return img;
    }
  

    //function to display the cart 
    function displayShoppingCart() {
        // shopping cart items list section
        const list = document.querySelector("#shoppingCartList");
        list.replaceChildren();
        //removing dot infront of list
        list.style.listStyleType = "none"

        const checkoutBtn = document.querySelector("#checkoutBtn");
        const shippingChoices = document.querySelector("#shippingChoices")
        const emptyCart = document.querySelector("#emptyCartMsg");

        //checks if cart is empty and display cart accordingly
        if(shoppingCart.length == 0){
            emptyCart.classList.remove("hidden");
            checkoutBtn.classList.add("hidden");
            shippingChoices.classList.add("hidden");
        }else{
            emptyCart.classList.add("hidden");
            checkoutBtn.classList.remove("hidden");
            shippingChoices.classList.remove("hidden");
        }

        for (let item of shoppingCart) {
            const li = document.createElement("li");
            li.className = "cart-row";

            // add delete button to <li>
            const deleteBtn = createDeleteBtn("delete")
            deleteBtn.dataset.id = item.id
            deleteBtn.addEventListener("click", deleteItem)
            li.appendChild(deleteBtn);

            // add thumbnail to <li> (***** add classname later for styling *****)
            li.appendChild(createThumbnail(item.thumbnail, item.title));

            // add product title to <li>
            const title = document.createElement("p");
            title.textContent = item.title;
            li.appendChild(createSpan(title, ""));

            // add price to <li>
            const price = document.createElement("p");
            price.textContent = `$${item.price.toFixed(2)}`;
            li.appendChild(createSpan(price, ""));

            // add quantity to <li>
            const quantity = document.createElement("p");
            quantity.textContent = item.quantity
            li.appendChild(createSpan(quantity, ""));

            // add subtotal to <li>
            const subtotal = document.createElement("p");
            subtotal.textContent = `$${(item.price * item.quantity).toFixed(2)}`;
            li.appendChild(createSpan(subtotal, ""));

            // add <li> to <ul> list
            list.appendChild(li);
        }

        const merchandiseAmount = document.querySelector("#merchandiseAmount");
        merchandiseAmount.textContent = `$${cartDollarValue.toFixed(2)}`

    }

    // function to delete item
    function deleteItem(e) {
        let id;
        
        // when user click delete <button>
        if (e.target.nodeName.toLowerCase() == "button")
            id = e.target.dataset.id;

        // find item with matching id. Splice taken from https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/splice
        let foundItem = 0;
        let removeTitle = "";
        for (let item of shoppingCart) {
            if(item.id == id){
                removeTitle = item.title;
                shoppingCart.splice(foundItem, 1);
                break;
            } else {
                foundItem++;
            }
        }
        

        displayShoppingCart();
        calcTotal();
        snackBarHandler(`You've removed ${removeTitle} from the cart!`);
    }

    // function to calculate the total
    function calcTotal() {
        const merchandiseAmount = document.querySelector("#merchandiseAmount");
        const shippingCost = document.querySelector("#shippingCost");
        const taxAmount = document.querySelector("#taxAmount");
        const totalAmount = document.querySelector("#totalAmount");

        // calculations for merchandise
        let merchandise = 0;
        for (let item of shoppingCart) {
            merchandise += item.price * item.quantity;
        };
        merchandiseAmount.textContent = "$" + merchandise.toFixed(2);

        // calculations for shipping cost
        const method = document.querySelector("#shippingMethod").value;
        const dest = document.querySelector("#shippingDest").value;
        let shipping = 0;
        if (merchandise > 500 || merchandise === 0) {
            shipping = 0;
        } else if (method === "standard" && dest === "CA") {
            shipping = 10;
        } else if (method === "standard" && dest === "US") {
            shipping = 15;
        } else if (method === "standard" && dest === "INT") {
            shipping = 20;
        } else if (method === "express" && dest === "CA") {
            shipping = 25;
        } else if (method === "express" && dest === "US") {
            shipping = 25;
        } else if (method === "express" && dest === "INT") {
            shipping = 30;
        } else if (method === "priority" && dest == "CA") {
            shipping = 35;
        } else if (method === "priority" && dest === "US") {
            shipping = 50;
        } else if (method === "priority" && dest === "INT") {
            shipping = 50;
        };
        shippingCost.textContent = "$" + shipping.toFixed(2);

        // calculations for tax
        let tax = 0;
        if (dest == "CA") tax = merchandise * 0.05;
        taxAmount.textContent = "$" + tax.toFixed(2);

        // calculations for total
        const total = merchandise + shipping + tax;
        totalAmount.textContent = "$" + total.toFixed(2);
    }


})
