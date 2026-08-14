sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast"
], (Controller,JSONModel,MessageToast) => {
    "use strict";
    var that;
    return Controller.extend("vcpconfigprod.controller.LocationDetails", {
        onInit() {
            that = this;
            that.oGModel = that.getOwnerComponent().getModel("oGModel");
            that.oModel = that.getOwnerComponent().getModel("BModel");
            that.oViewModel = new JSONModel({
                selectedItem: {}
            });
			
            that.getView().setModel(that.oViewModel, "detailView");
            var oRouter = this.getOwnerComponent().getRouter();
            oRouter.getRoute("LocationDetails").attachPatternMatched(this._onPatternMatched, this);
            
        },
       
        _onPatternMatched: function(oEvent) {
            var oArgs = oEvent.getParameter("arguments");  // Get parameters passed during navigation
            
            // Create an object with the route parameters
            var oSelectedItem = {
                LOCATION_ID: oArgs.location,
                PRODUCT_ID: oArgs.product,
                LOCATION_DESC: oArgs.locationDesc,
                PROD_DESC: oArgs.prodDesc,
                LOTSIZE_KEY: oArgs.lotsizekey,
                LOT_SIZE: oArgs.lotsize,
                PROCUREMENT_TYPE: oArgs.procurement,
                PLANNING_STRATEGY: oArgs.planning
            };
            
            // Update the view model with the selected item
            this.oViewModel.setProperty("/selectedItem", oSelectedItem);
        },
        
        onNavBack: function () {
            if (document.referrer) {
               
                window.history.back();
            } else {
                
                window.location.href = '/';  
            }
        }

    })
});


        
        