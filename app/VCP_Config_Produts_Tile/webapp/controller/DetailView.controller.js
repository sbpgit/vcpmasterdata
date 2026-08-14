sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
  ],
  function (Controller, JSONModel, Filter, FilterOperator) {
    "use strict";
    var that;

    return Controller.extend("vcpconfigprod.controller.DetailView", {
      onInit() {
        that = this
        that.charModel = new JSONModel();
        that.locModel = new JSONModel();
        // that._loadMoreLocations(0, 10);

        // var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
        // oRouter.getRoute("DetailView").attachMatched(this.getCharDetails, this)
        // var router = sap.ui.core.UIComponent.getRouterFor(this);
        // router.attachRoutePatternMatched(this.onRoutePatternMatched, this);
      },
      getCharDetails: function (selected) {
         that.byId("SearchforLocPPT").setValue("");
        that.byId("SearchforProdPPT").setValue("");
        that.CharDetailList = that.byId("idCharDetailPPT");
        var oSel = selected;
        // var sSelProd = oSel.PRODUCT_ID
        var sSelrefProd = oSel.REF_PRODID
        that.sSelProd = that.getView().getModel("oGModel").getProperty("/sSelProd")
        that.aDetails = that.getView().getModel("oGModel").getProperty("/aCharDetails")
        var aLocDetails = that.getView().getModel("oGModel").getProperty("/locations")
        let allLoc = aLocDetails.filter(e => e.LOCATION_ID === oSel.LOCATION_ID)
        that.aLoc = that.removeDuplicate(allLoc, 'LOCATION_ID');
        var loclength = that.aLoc.length;
        var allCharDetails = [];
        if (loclength > 0) {
          var fetchCount = 0;
          for (var i = 0; i < loclength; i++) {
            var oLocId = that.aLoc[i].LOCATION_ID;
            that.getOwnerComponent().getModel("BModel").read("/getPartialChar", {
              filters: [
                new Filter("LOCATION_ID", FilterOperator.EQ, oLocId),
                new Filter("PRODUCT_ID", FilterOperator.EQ, that.sSelProd),
                new Filter("REF_PRODID", FilterOperator.EQ, sSelrefProd)
              ],
              success: function (oData) {
                allCharDetails = allCharDetails.concat(oData.results);
                fetchCount++;
                if (fetchCount === loclength) {
                  allCharDetails = allCharDetails.filter((value, index, self) =>
                    index === self.findIndex((x) => (
                      x.CHAR_VALUE === value.CHAR_VALUE &&
                      x.CHAR_NUM === value.CHAR_NUM &&
                      x.CLASS_NAME === value.CLASS_NAME
                    ))
                  );
                  var oCharModel = new sap.ui.model.json.JSONModel();
                  oCharModel.setData({
                    results: allCharDetails
                  });
                  that.CharDetailList.setModel(oCharModel);
                }
              },
              error: function (oError) {
                // Handle error if data fetch fails
                console.error("Error fetching data: ", oError);
              }
            });
          }
        }
        that.locModel.setData({
          aItems: that.aLoc
        })
        that.byId("LocTablePPT").setModel(that.locModel)
        that.byId("LocTablePPT").getBinding("items").filter([]);
        // that.charModel.setData({
        //   results: that.aDetails,
        // });
        that.CharDetailList.setModel(that.charModel);

        // var sSelProd = that.getView().getModel("oGModel").getProperty("/sSelProd")
        // that.byId("ProdPanelPPT").setHeaderText("Product Characteristics" + " - " + sSelProd);
        // that.byId("LocPanelPPT").setHeaderText("Locations")
        var LocLength = that.aLoc.length
        var CharLength = that.CharDetailList.getItems().length;
        var sTextProd = "Product " + " - " + that.sSelProd
        // that.byId("ProdPanelPPT").setHeaderText(sTextProd + "  " + "(" + (CharLength) + ")")
        // that.byId("LocPanelPPT").setHeaderText("Locations (" + (LocLength) + ")")
        that.CharDetailList.getModel().setSizeLimit(5000)
      },
      onGrowingFinished: function (params) {
        var LocLength = that.aLoc.length
        var CharLength = that.CharDetailList.getItems().length;
        var sTextProd = "Product " + " - " + that.sSelProd
        var CharLength = that.CharDetailList.getItems().length;
        that.byId("LocPanelPPT").setHeaderText("Product Locations (" + (LocLength) + ")")
        that.byId("ProdPanelPPT").setHeaderText(sTextProd + "  " + "(" + (CharLength) + ")")
      },
      removeDuplicate: function (array, key) {
        var check = new Set();
        return array.filter(obj => !check.has(obj[key]) && check.add(obj[key]));
      },
      onSearchForLoc: function (oEvent) {
        if (oEvent.getSource().sId.includes("SearchforLocPPT")) {
          var sQuery = oEvent.getParameter("value") || oEvent.getParameter("newValue")
          var oFilters = [];
          if (sQuery !== "") {
            oFilters.push(
              new Filter({
                filters: [
                  new Filter("LOCATION_ID", FilterOperator.Contains, sQuery),
                  new Filter("LOCATION_DESC", FilterOperator.Contains, sQuery)
                ],
                and: false,
              })
            )
          }
          that.byId("LocTablePPT").getBinding("items").filter(oFilters)
          var LocLength = that.byId("LocTablePPT").getBinding("items").filter(oFilters).aLastContextData.length
          that.byId("LocPanelPPT").setHeaderText("Product Locations (" + (LocLength) + ")")
          // var LocLength = that.aLoc.length
          // var CharLength = that.aDetails.length
          // var sTextProd = "Product " + " - " + that.sSelProd 
          // that.byId("ProdPanelPPT").setHeaderText(sTextProd + "  " + "(" + (CharLength) + ")")
          // that.byId("LocPanelPPT").setHeaderText("Locations (" + (LocLength) + ")")

        } else {
          var sQuery = oEvent.getParameter("value") || oEvent.getParameter("newValue")
          var oFilters = [];
          if (sQuery !== "") {
            oFilters.push(
              new Filter({
                filters: [
                  new Filter("CLASS_NAME", FilterOperator.Contains, sQuery),
                  new Filter("CHAR_NAME", FilterOperator.Contains, sQuery),
                  new Filter("CHAR_DESC", FilterOperator.Contains, sQuery),
                  new Filter("CHAR_VALUE", FilterOperator.Contains, sQuery)
                ],
                and: false,
              })
            )
          }
          that.byId("idCharDetailPPT").getBinding("items").filter(oFilters)
          var CharLength = that.byId("idCharDetailPPT").getBinding("items").filter(oFilters).aLastContextData.length
          var sTextProd = "Product " + " - " + that.sSelProd
          that.byId("ProdPanelPPT").setHeaderText(sTextProd + "  " + "(" + (CharLength) + ")")
        }

      },
      onCloseDetailPage:function(){
        var oFCL = this.oView.getParent().getParent();
        oFCL.setLayout(sap.f.LayoutType.StartColumnFullScreen)
      }
    });
  }
);
