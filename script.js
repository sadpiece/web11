let allProducts = [];
let nextId = 13;
let cheapHighlighted = false;

$(document).ready(function () {
  // Завантаження даних із JSON-файлу
  $.getJSON("data/products.json", function (data) {
    allProducts = data;
    fillBrandFilter(allProducts);
    renderProducts(allProducts);
  }).fail(function () {
    $("#countInfo").text("Помилка завантаження data/products.json. Запустіть сторінку через Live Server.");
    $("#countInfo").css("color", "#c0392b");
  });

  // Пошук при натисканні кнопки або введенні тексту
  $("#searchForm").submit(function (event) {
    event.preventDefault();
    applyFilters();
  });

  $("#searchInput").keyup(function () {
    applyFilters();
  });

  // Фільтрація за брендом і сортування за ціною
  $("#brandFilter").change(function () {
    applyFilters();
  });

  $("#sortPrice").change(function () {
    applyFilters();
  });

  // Скидання фільтрів
  $("#resetBtn").click(function () {
    $("#searchInput").val("");
    $("#brandFilter").val("all");
    $("#sortPrice").val("default");
    cheapHighlighted = false;
    $("#highlightCheapBtn").text("Підсвітити товари до 3500 грн");
    applyFilters();
  });

  // Показ / приховування форми додавання товару (slideToggle)
  $("#toggleAddBtn").click(function (event) {
    event.preventDefault();
    $("#addFormBox").slideToggle(300);
  });

  $("#cancelAddBtn").click(function () {
    $("#addFormBox").slideUp(300);
    $("#addError").text("");
  });

  // Додавання нового товару в масив та DOM
  $("#addProductForm").submit(function (event) {
    event.preventDefault();

    let name = $("#newName").val().trim();
    let brand = $("#newBrand").val().trim();
    let price = Number($("#newPrice").val());
    let power = $("#newPower").val().trim();
    let volume = $("#newVolume").val().trim();
    let desc = $("#newDesc").val().trim();

    if (name.length < 2 || brand.length < 2 || price <= 0) {
      $("#addError").text("Заповніть назву, виробника та коректну ціну (більше 0).");
      return;
    }

    if (power === "") {
      power = "800 Вт";
    }
    if (volume === "") {
      volume = "5 л";
    }
    if (desc === "") {
      desc = "Опис товару буде додано пізніше.";
    }

    let newItem = {
      id: nextId,
      name: name,
      brand: brand,
      price: price,
      image: "images/tefal1.jpg",
      power: power,
      volume: volume,
      description: desc
    };

    nextId++;
    allProducts.push(newItem);

    fillBrandFilter(allProducts);
    applyFilters();

    $("#addProductForm")[0].reset();
    $("#addError").text("");
    $("#addFormBox").slideUp(300);
  });

  // Розгортання опису товару в картці (slideToggle + text)
  $("#productList").on("click", ".more-btn", function () {
    let card = $(this).closest(".photo");
    let details = card.find(".product-details");

    details.slideToggle(250);

    if ($(this).text() === "Детальніше") {
      $(this).text("Згорнути");
    } else {
      $(this).text("Детальніше");
    }
  });

  // Видалення картки товару (fadeOut + remove)
  $("#productList").on("click", ".delete-btn", function () {
    let card = $(this).closest(".photo");
    let id = Number(card.attr("data-id"));

    let confirmed = confirm("Видалити цей товар зі списку?");
    if (confirmed) {
      let updatedList = [];
      for (let i = 0; i < allProducts.length; i++) {
        if (allProducts[i].id !== id) {
          updatedList.push(allProducts[i]);
        }
      }
      allProducts = updatedList;

      card.fadeOut(250, function () {
        $(this).remove();
        fillBrandFilter(allProducts);
        updateCounter($(".photo").length);
      });
    }
  });

  // Підсвічування недорогих товарів через .css()
  $("#highlightCheapBtn").click(function () {
    cheapHighlighted = !cheapHighlighted;

    if (cheapHighlighted) {
      $(this).text("Прибрати підсвічування");
    } else {
      $(this).text("Підсвітити товари до 3500 грн");
    }

    updateCheapHighlight();
  });
});

function fillBrandFilter(products) {
  let currentValue = $("#brandFilter").val();
  let brands = [];

  for (let i = 0; i < products.length; i++) {
    let brand = products[i].brand;
    if (brands.indexOf(brand) === -1) {
      brands.push(brand);
    }
  }

  $("#brandFilter").empty();
  $("#brandFilter").append('<option value="all">Усі виробники</option>');

  for (let i = 0; i < brands.length; i++) {
    $("#brandFilter").append('<option value="' + brands[i] + '">' + brands[i] + "</option>");
  }

  if (currentValue && brands.indexOf(currentValue) !== -1) {
    $("#brandFilter").val(currentValue);
  } else {
    $("#brandFilter").val("all");
  }
}

function applyFilters() {
  let query = $("#searchInput").val().trim().toLowerCase();
  let selectedBrand = $("#brandFilter").val();
  let sortType = $("#sortPrice").val();

  let filtered = [];

  for (let i = 0; i < allProducts.length; i++) {
    let item = allProducts[i];
    let nameMatch = false;
    let brandMatch = false;

    if (query === "" || item.name.toLowerCase().indexOf(query) !== -1) {
      nameMatch = true;
    }

    if (selectedBrand === "all" || item.brand === selectedBrand) {
      brandMatch = true;
    }

    if (nameMatch && brandMatch) {
      filtered.push(item);
    }
  }

  if (sortType === "asc") {
    filtered.sort(function (a, b) {
      return a.price - b.price;
    });
  } else if (sortType === "desc") {
    filtered.sort(function (a, b) {
      return b.price - a.price;
    });
  }

  renderProducts(filtered);
}

function renderProducts(list) {
  $("#productList").empty();

  if (list.length === 0) {
    $("#noResults").show();
    updateCounter(0);
    return;
  }

  $("#noResults").hide();

  for (let i = 0; i < list.length; i++) {
    let item = list[i];

    let cardHtml =
      '<div class="photo" data-id="' + item.id + '" data-price="' + item.price + '">' +
        '<p><img src="' + item.image + '" alt="' + item.name + '" /></p>' +
        '<p class="brand">Виробник: ' + item.brand + "</p>" +
        '<p class="prod-name">' + item.name + "</p>" +
        '<p class="price">' + item.price + " грн</p>" +
        '<div class="card-actions">' +
          '<button type="button" class="more-btn">Детальніше</button>' +
          '<button type="button" class="delete-btn">Видалити</button>' +
        "</div>" +
        '<div class="product-details">' +
          "<p><strong>Потужність:</strong> " + item.power + "</p>" +
          "<p><strong>Об'єм чаші:</strong> " + item.volume + "</p>" +
          "<p>" + item.description + "</p>" +
        "</div>" +
      "</div>";

    $("#productList").append(cardHtml);
  }

  $(".photo").hide().fadeIn(250);
  updateCounter(list.length);
  updateCheapHighlight();
}

function updateCounter(count) {
  $("#countInfo").text("Знайдено товарів: " + count);

  if (count === 0) {
    $("#countInfo").css("color", "#c0392b");
    $("#noResults").show();
  } else {
    $("#countInfo").css("color", "#343a40");
  }
}

function updateCheapHighlight() {
  $(".photo").each(function () {
    let price = Number($(this).attr("data-price"));

    if (cheapHighlighted && price <= 3500) {
      $(this).css({
        "border-color": "#e67e22",
        "background-color": "#fff8f0"
      });
    } else {
      $(this).css({
        "border-color": "#e0e0e0",
        "background-color": "#ffffff"
      });
    }
  });
}
