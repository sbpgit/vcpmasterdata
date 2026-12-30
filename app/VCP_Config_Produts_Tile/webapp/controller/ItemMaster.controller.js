sap.ui.define(
  [
    "vcpconfigprod/controller/BaseController",
    "sap/m/MessageToast",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/m/MessageBox",
    "sap/ui/Device",
  ],
  function (
    BaseController,
    MessageToast,
    JSONModel,
    Filter,
    FilterOperator,
    MessageBox,
    Device
  ) {
    "use strict";
    var that;
    return BaseController.extend("vcpconfigprod.controller.ItemMaster", {
      onInit: function () {
        this.oModel = new JSONModel();
        this.skip = 0;
        this.prod = [];
        this.loc = [];
        that = this;
        this.getOwnerComponent().getModel("BModel").read("/getUserPreferences", {
          filters: [new Filter("PARAMETER", FilterOperator.EQ, "MAX_RECORDS")],
          success: (oData) => {
            this.getOwnerComponent()
              .getModel("oGModel")
              .setProperty("/MaxCount", oData.results[0].PARAMETER_VALUE);

            this.getProducts();
            this.getLocProd();


          },
          error: (oData, error) => {
            console.log(error);
          },
        });
        this.calculateDynamicRowCount();
        // window.addEventListener("resize", this.calculateDynamicRowCount.bind(this));
      },
      calculateDynamicRowCount: function () {
        // const oTable = this.getView().byId("prodListCPC");

        // if (!oTable) return;
        // const HEADER_HEIGHT = 230;
        // const ROW_HEIGHT = 42;

        // const screenHeight = window.innerHeight;
        // const availableHeight = screenHeight - HEADER_HEIGHT;

        // const rowCount = Math.floor(availableHeight / ROW_HEIGHT);

        // oTable.setVisibleRowCount(rowCount);
      },
      getProducts: function () {
        var topCount = this.getOwnerComponent().getModel("oGModel").getProperty("/MaxCount");
        this.getOwnerComponent().getModel("BModel").read("/getProducts", {
          urlParameters: {
            "$skip": this.skip,
            "$top": topCount,
          },
          success: (aData) => {
            if (topCount == aData.results.length) {
              this.skip += parseInt(topCount);
              this.prod = this.prod.concat(aData.results);
              this.getProducts();
            } else {
              this.skip = 0;
              this.prod = this.prod.concat(aData.results);
            }
          },
          error: () => {
            MessageToast.show("Failed to get data");
          },
        });
      },

      getLocProd: function () {
        var topCount = this.getOwnerComponent().getModel("oGModel").getProperty("/MaxCount");
        this.getOwnerComponent().getModel("BModel").read("/getLocProd", {
          urlParameters: {
            "$skip": this.skip,
            "$top": topCount,
          },
          success: (aData) => {
            if (topCount == aData.results.length) {
              this.skip += parseInt(topCount);
              this.loc = this.loc.concat(aData.results);
              this.getLocProd();
            } else {
              this.skip = 0;
              this.loc = this.loc.concat(aData.results);
            }
          },
          error: () => {
            MessageToast.show("Failed to get data");
          },
        });
      },
      getProdClass: function () {
        this.getModel("BModel").read("/getProdClassNew", {
          headers: {
            "x-user-id": that.getUser(),
          },
          success: (oData) => {
            var keys = ["PRODUCT_ID", "CLASS_NUM"];
            var keys1 = ["PRODUCT_ID"];
            this.aData = this.removeDuplicatemultiple(JSON.parse(oData.getProdClassNew), keys);
            this.aData1 = this.removeDuplicatemultiple(JSON.parse(oData.getProdClassNew), keys1);
            if (that.aBomData.length > 0) {
              that.aData1.forEach(element => {
                that.aBomData.filter((f) => {
                  
                  if (f.PRODUCT_ID == element.PRODUCT_ID) {
                    let key = "ACCESS_NODE"
                    let key1 = "LOCATION_DESC"
                   element[key1] = f.LOCATION_DESC
                    element[key] = f.ACCESS_NODE
                   
                  }
                })
              });

            }
            that.getOwnerComponent().getModel('ClassModels').setData({
              class: this.aData
            })
            this.oModel.setData({ results: this.aData1 });
            that.getOwnerComponent().getModel('Configproducts_model').setData({
              items: this.aData1
            })
            this.byId("prodListCPC").setModel(this.oModel);
            // that.byId("prodListCPC").setSelectedIndex(0)
            that.byId("prodListCPC").setSelectedItem(that.byId("prodListCPC").getItems()[0], true);
            that.onhandlePress()

          },
          error: () => {
            MessageToast.show("Failed to get data");
          },
        });

      },
      onAfterRendering: function () {
        const oGModel = this.getModel("oGModel");

        this.getModel("BModel").callFunction("/getBOMLocProdNode", {
          headers: {
            "x-user-id": that.getUser(),
          },
          success: function (oData) {
            sap.ui.core.BusyIndicator.hide();
            var oDataModel = new sap.ui.model.json.JSONModel();
            that.aBomData = JSON.parse(oData.getBOMLocProdNode)
            if (that.aBomData.length > 0) {
              // aData = aData.filter(item => item.PROD_TYPE === 'KMAT' || item.PROD_TYPE==='ZVEH');
              that.aBomData = that.aBomData.sort((a, b) => (a.PRODUCT_ID.toString().toLowerCase() > b.PRODUCT_ID.toString().toLowerCase()) ? 1 : -1)
              oDataModel.setData({
                results: that.aBomData
              });
              if (that.aBomData[0].ACCESS_NODE) {
                that.aBomData[0].ACCESS_NODE = " / " + that.aBomData[0].ACCESS_NODE;
              }
              that.getProdClass()

            }

          },
          error: function () {
            sap.ui.core.BusyIndicator.hide();
            MessageToast.show("Failed to get Data");
          },
        });
      },

      removeDuplicatemultiple: function (array, keys) {
        const filtered = array.filter(
          (s => o =>
            (k => !s.has(k) && s.add(k))(keys.map(k => o[k]).join("|"))
          )(new Set())
        );
        return filtered;
      },

      onhandlePress: function () {
        const oGModel = this.getModel("oGModel");
        // const oSelItem = oEvent.getSource().getSelectedItem().getBindingContext().getObject();

        // let oTable = that.byId("prodListCPC");
        // let iIndex = oTable.getSelectedIndex();
        let oContext = that.byId("prodListCPC").getSelectedContexts()[0] //oTable.getContextByIndex(iIndex);
        if (!oContext) {
          return;
        }
        // var oContext = oItem.getBindingContext();
        var oSelItem = oContext.getObject();
        let getClass = that.getOwnerComponent().getModel('ClassModels').getData();

        let getFilterValues = getClass.class.filter(i => i.PRODUCT_ID == oSelItem.PRODUCT_ID)
        that.getOwnerComponent().getModel('FClassModels').setData({
          class: getFilterValues
        })

        let oProdTyp, oField1, oField2, oField3, oField4, oField5;

        if (this.prod) {
          for (let i = 0; i < this.prod.length; i++) {
            if (oSelItem.PRODUCT_ID === this.prod[i].PRODUCT_ID) {
              oProdTyp = this.prod[i].PROD_TYPE;
              oField1 = this.prod[i].RESERVE_FIELD1;
              oField2 = this.prod[i].RESERVE_FIELD2;
              oField3 = this.prod[i].RESERVE_FIELD3;
              oField4 = this.prod[i].RESERVE_FIELD4;
              oField5 = this.prod[i].RESERVE_FIELD5;
              break;
            }
          }
        }

        this.aLoc = this.loc.filter(e => e.PRODUCT_ID === oSelItem.PRODUCT_ID);

        // Set all data to global model
        oGModel.setProperty("/prdId", oSelItem.PRODUCT_ID);
        oGModel.setProperty("/allItem", oSelItem)
        oGModel.setProperty("/AcsNode", oSelItem.ACCESS_NODE)
        oGModel.setProperty("/className", oSelItem.CLASS_NAME);
        oGModel.setProperty("/classNo", oSelItem.CLASS_NUM);
        oGModel.setProperty("/prodDesc", oSelItem.PROD_DESC);
        oGModel.setProperty("/prodFam", oSelItem.PROD_FAMILY);
        oGModel.setProperty("/prodGroup", oSelItem.PROD_GROUP);
        oGModel.setProperty("/prodModel", oSelItem.PROD_MODEL);
        oGModel.setProperty("/prodMidRng", oSelItem.PROD_MDLRANGE);
        oGModel.setProperty("/prodSeries", oSelItem.PROD_SERIES);
        oGModel.setProperty("/Class_Desc", oSelItem.CLASS_DESC);
        oGModel.setProperty("/prodType", oProdTyp);
        oGModel.setProperty("/ResField1", oField1);
        oGModel.setProperty("/ResField2", oField2);
        oGModel.setProperty("/ResField3", oField3);
        oGModel.setProperty("/ResField4", oField4);
        oGModel.setProperty("/ResField5", oField5);
        oGModel.setProperty("/aLoc", this.aLoc);

        var oFCL = this.getView().getParent().getParent();
        if (oFCL && oFCL.isA("sap.f.FlexibleColumnLayout")) {

          oFCL.setLayout(sap.f.LayoutType.TwoColumnsMidExpanded);
        }
        sap.ui.controller("vcpconfigprod.controller.ItemDetail")._onRouteMatched()
        // Navigate without productId
        // this.getOwnerComponent().getRouter().navTo("itemDetail");
      },

      onSearch: function (oEvent) {
        var sQuery = oEvent.getParameter("value") || oEvent.getParameter("newValue");
        var oFilters = [];

        if (sQuery !== "") {
          oFilters.push(
            new Filter({
              filters: [
                new Filter("PRODUCT_ID", FilterOperator.Contains, sQuery),
                new Filter("PROD_DESC", FilterOperator.Contains, sQuery),
                new Filter("ACCESS_NODE", FilterOperator.Contains, sQuery)
              ],
              and: false,
            })
          );
        }
        this.byId("prodListCPC").getBinding("items").filter(oFilters);
      },

      onReviewsLoaded: function () {
        let oTable = that.byId("prodListCPC");
        let oBinding = oTable.getBinding("items");
        let iTotalItems = oBinding.getLength();
        let oViewModel = this.getView().getModel("viewModel");
        if (!oViewModel) {
          oViewModel = new sap.ui.model.json.JSONModel({
            tableCount: "(0)",
          });
          this.getView().setModel(oViewModel, "viewModel");
        }
        oViewModel.setProperty("/tableCount", "(" + iTotalItems + ")");
      },

      onNavPress: function () {
        if (sap.ushell && sap.ushell.Container && sap.ushell.Container.getService) {
          var oCrossAppNavigator = sap.ushell.Container.getService("CrossApplicationNavigation");
          // generate the Hash to display 
          var hash = (oCrossAppNavigator && oCrossAppNavigator.hrefForExternal({
            target: {
              semanticObject: "VCPDocument",
              action: "Display"
            }
          })) || "";
          var oStorage = jQuery.sap.storage(jQuery.sap.storage.Type.local);
          oStorage.put("nodeId", 23);
          //Generate a  URL for the second application
          var url = window.location.href.split('#')[0] + hash;
          //Navigate to second app
          sap.m.URLHelper.redirect(url, true);
        }
      },

      onLocationValueHelp: function () {
        let classData = this.getOwnerComponent().getModel("Configproducts_model").getData().items || [];
        let allLoc = classData.filter(item => item.LOCATION_ID);
        let uniqueLoc = allLoc.filter((v, i, a) => a.findIndex(t => t.LOCATION_ID === v.LOCATION_ID) === i);
        this._aLocBackup = uniqueLoc;
        this.getModel("oGModel").setProperty("/aLoc", uniqueLoc);
        if (!this._oLocVH) {
          this._oLocVH = sap.ui.xmlfragment(
            "vcpconfigprod.fragments.LocationList",
            this
          );
          this.getView().addDependent(this._oLocVH);
        }
        this._oLocVH.open();
      },

      onLocationSearch: function (oEvent) {
        const sValue = oEvent.getParameter("value");
        const oBinding = oEvent.getSource().getBinding("items");
        if (!sValue) {
          oBinding.filter([]);
          return;
        }
        const oFilter = new sap.ui.model.Filter("LOCATION_ID", sap.ui.model.FilterOperator.Contains, sValue);
        oBinding.filter([oFilter]);
      },

      onLocationConfirm: function (oEvent) {
        const oSelectedItem = oEvent.getParameter("selectedItem");
        const sLocId = oSelectedItem.getTitle().trim();
        this.byId("idLocVH").setValue(sLocId);
        this.getModel("oGModel").setProperty("/selectedLoc", sLocId);
        const oList = this.byId("prodListCPC");
        const oBinding = oList.getBinding("items");
        oBinding.filter([]);
        const oFilter = new sap.ui.model.Filter("LOCATION_ID", sap.ui.model.FilterOperator.EQ, sLocId);

        oBinding.filter([oFilter]);
      },
      
      onLocationCancel: function () {
        this.getModel("oGModel").setProperty("/aLoc", this._aLocBackup || []);
        const oInput = this.byId("idLocVH");
        oInput.setValue("");
        this.getModel("oGModel").setProperty("/selectedLoc", "");
        const oList = this.byId("prodListCPC");
        const oBinding = oList.getBinding("items");
        if (oBinding) {
          oBinding.filter([]);
        }
      },
      onLocationLiveChange: function (oEvent) {
        const sValue = oEvent.getParameter("value");
        const oList = this.byId("prodListCPC");
        const oBinding = oList.getBinding("items");
        if (!sValue || sValue.trim() === "") {
          oBinding.filter([]);
          this.getModel("oGModel").setProperty("/selectedLoc", "");
          return;
        }
      }
    });
  }
);

