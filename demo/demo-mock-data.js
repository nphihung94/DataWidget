/* Shared mock dataset (90 transactions) used by demo pages */
var mockData = (function() {
  var categories = ['Electronics','Food & Beverage','Retail','Healthcare','Travel'];
  var regions    = ['North','South','Central','East'];
  var payments   = ['Credit Card','Bank Transfer','E-Wallet'];
  var statuses   = ['completed','completed','completed','pending','failed'];
  var merchants  = ['TechMart VN','FoodHub','MegaRetail','PharmaCare','TravelEasy',
                    'DigiShop','CafeDelight','FashionPlus','HealthZone','AirLink'];
  function rand(a) { return a[Math.floor(Math.random() * a.length)]; }
  function randInt(lo, hi) { return Math.floor(Math.random() * (hi - lo + 1)) + lo; }
  function dateNDaysAgo(n) { var d = new Date(); d.setDate(d.getDate() - n); return d.toISOString().split('T')[0]; }
  var rows = [];
  for (var i = 1; i <= 90; i++) {
    rows.push({ id:'TXN-'+(10000+i), date:dateNDaysAgo(randInt(0,89)), merchant:rand(merchants),
      category:rand(categories), region:rand(regions), paymentMethod:rand(payments),
      amount:randInt(50000,5000000), status:rand(statuses) });
  }
  return rows;
})();
