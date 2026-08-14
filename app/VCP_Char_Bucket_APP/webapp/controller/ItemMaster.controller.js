sap.ui.define(
  [
    "vcpapp/vcpappcharvaluebucket/controller/BaseController",
    "sap/m/MessageToast",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/m/MessageBox",
    "sap/ui/Device",
    "../model/formatter"
  ],
  function (
    BaseController,
    MessageToast,
    JSONModel,
    Filter,
    FilterOperator,
    MessageBox,
    Device,
    formatter
  ) {
    "use strict";
    var that, oGModel;
    var aResults;
    var oAlDat;

    return BaseController.extend("vcpapp.vcpappcharvaluebucket.controller.ItemMaster", {
      formatter: formatter,
      /**
       * Called when a controller is instantiated and its View controls (if available) are already created.
       * Can be used to modify the View before it is displayed, to bind event handlers and do other one-time initialization.
       */
      onInit: function () {
        that = this;
        that.selectedArray = [];
        that.indexArray = [];
        that.oIndexArray = [];
        // Declaring JSON Model and size limit
        that.oModel = new JSONModel();
        this.locModel = new JSONModel();
        this.prodModel = new JSONModel();
        this.variantModel = new sap.ui.model.json.JSONModel();
        this.viewDetails = new sap.ui.model.json.JSONModel();
        this.newModel = new sap.ui.model.json.JSONModel();
        this.variantFavModel = new sap.ui.model.json.JSONModel();
        that.oGModel = that.getOwnerComponent().getModel("oGModel");

        // Declaring JSON Models and size limit
        that.oCharModel = new JSONModel();
        that.charnameModel = new JSONModel();
        that.charvalueModel = new JSONModel();
        that.locModel.setSizeLimit(1000);
        that.prodModel.setSizeLimit(1000);
        this.oModel.setSizeLimit(1000);
        that.variantModel.setSizeLimit(5000);
        that.viewDetails.setSizeLimit(5000);
        that.variantFavModel.setSizeLimit(5000);
        that.oGModel.setProperty("/Favourite", "");

        this.bus = sap.ui.getCore().getEventBus();
        this.bus.subscribe("data", "refreshMaster", this.refreshMaster, this);
        this.bus.publish("nav", "toBeginPage", {
          viewName: this.getView().getProperty("viewName"),
        });
        // Declaring value help dialogs
        this._oCore = sap.ui.getCore();

        if (!this._valueHelpDialogProd) {
          this._valueHelpDialogProd = sap.ui.xmlfragment(
            "vcpapp.vcpappcharvaluebucket.view.ProdDialog",
            this
          );
          this.getView().addDependent(this._valueHelpDialogProd);
        }


        if (!this._valueHelpDialogChar_num) {
          this._valueHelpDialogChar_num = sap.ui.xmlfragment(
            "vcpapp.vcpappcharvaluebucket.view.CharNum",
            this
          );
          this.getView().addDependent(this._valueHelpDialogChar_num);
        }
        that = this;
        that.oGModel.setProperty("/idSaveBtn", "");
        that.deletedArray = [];
        that.oList = this.byId("idMasteraviewCB");
        this.oProd = this.byId("idChar_NumCB");
        
        that.getOwnerComponent().getModel("BModel").callFunction("/funcCharValBucket", {
          headers: {
          "x-user-id":  that.getUser(),
        },
          success: function (oData) {
            var compressedData = Uint8Array.from(atob(JSON.parse(oData.funcCharValBucket).compressed), c => c.charCodeAt(0));

            // Decompress using pako
            var decompressed = window.pako.inflate(compressedData, { to: "string" });
            that.oNumtypeData = JSON.parse(decompressed)
            // that.oNumtypeData = JSON.parse(oData.funcCharValBucket)
          },
          error: function () {
            sap.ui.core.BusyIndicator.hide();

          }
        });

        that.getData();
        this.getRouter()
          .getRoute("ItemMaster")
          .attachPatternMatched(this._onPatternMatched.bind(this));
      },

      _onPatternMatched: function () {
        that = this;
        that.oGModel.setProperty("/idSaveBtn", "");
        that.deletedArray = [];
        // Calling function
        that.getData();
      },


      // fetch: function (allData) {
      //   var that = this;
      // //  var oModel = that.getOwnerComponent().getModel('BModel');
      //   var pageSize = 1000; // Set your desired page size
      //   var skip = 0; // Initial skip value
      //   var allData = [];
      //   function fetchData() {
      //     // sap.ui.core.BusyIndicator.show();
      //    // sap.ui.core.BusyIndicator.show();
      //   that.getOwnerComponent().getModel("BModel").read('/getCharValMaster', {
      //       urlParameters: {
      //         $top: pageSize,
      //         $skip: skip
      //       },
      //       success: function (aData) {
      //         var aResult = aData.results;

      //         if (aResult.length > 0) {
      //           allData = allData.concat(aResult);
      //           skip += pageSize;
      //           fetchData();

      //           var oGblModel = that.getOwnerComponent().getModel("oGModel")
      //           oGblModel.setData({
      //             allData
      //           })
      //         }

      //         else {
      //           if (aResult.length == 0) {
      //             that.oAllChar();
      //             that.getChar();
      //           //  DO NOTHING
      //           }
      //         }


      //       },
      //       error: function (error) {
      //         console.log(error);
      //       }
      //     });
      //   }
      //   fetchData();
      // },

      // oAllChar: function () {
      //   sap.ui.core.BusyIndicator.show();
      //   var oFilter = new sap.ui.model.Filter("CHAR_TYPE", sap.ui.model.FilterOperator.EQ, "NUM");
      //   that.getOwnerComponent().getModel("BModel").read("/getCharValMaster", {
      //     filters: [oFilter],
      //     success: function (oData) {
      //       sap.ui.core.BusyIndicator.hide();
      //       var oRes = oData.results;
      //       aResults = that.removeDuplicates(oRes, 'CHAR_NAME');
      //       // var oData = that.getOwnerComponent().getModel("oGModel").oData.allData;
      //       that.oGModel.setProperty("/aResults", oRes);
      //       that.getProducts();
      //     },
      //     error: function () {
      //       sap.ui.core.BusyIndicator.hide();
      //       // Handle error here
      //     }
      //   });
      // },



      // getProducts: function () {
      //   var oFilters = [];
      //   // aResults getting data from "oAllChar Function"
      //   for (var i = 0; i < aResults.length; i++) {
      //     var sFilter = new sap.ui.model.Filter({
      //       path: "CHAR_NAME",
      //       operator: sap.ui.model.FilterOperator.EQ,
      //       value1: aResults[i].CHAR_NAME,
      //     });
      //     oFilters.push(sFilter);
      //   }
      //   that.getOwnerComponent().getModel("BModel").read("/getProdClsChar", {
      //     filters: oFilters,
      //     success: function (oData) {
      //       var aProduct = [];
      //       aProduct = oData.results.filter(product =>
      //         aResults.some(result => result.CHAR_NAME === product.CHAR_NAME)
      //       );

      //       that.oGModel.setProperty("/oProduct", aProduct)
      //       that.oGetDesc();
      //     },
      //     error: function (oData, error) {
      //       //  sap.ui.core.BusyIndicator.hide();
      //       MessageToast.show("error");
      //     },
      //   });
      // },

      // oGetDesc: function () {
      //   var oFilters = [];
      //   that.getOwnerComponent().getModel("BModel").read("/getProducts", {
      //     filters: oFilters,
      //     success: function (oData) {
      //       var aProduct = [];
      //       var oPrDesc = that.oGModel.getProperty("/oProduct")
      //       aProduct = oData.results.filter(product =>
      //         oPrDesc.some(result => result.PRODUCT_ID === product.PRODUCT_ID)
      //       );
      //       // var oProducts = oData.results
      //       // var aProduct = [];
      //       // for (var i = 0; i < oPrDesc.length; i++) {
      //       //   for (var n = 0; n < oProducts.length; n++) {
      //       //     if (oPrDesc[i].PRODUCT_ID === oProducts[n].PRODUCT_ID) {
      //       //       aProduct.push(oPrDesc[i])
      //       //     }
      //       //   }
      //       // }
      //       that.oGModel.setProperty("/oProductDesc", aProduct)
      //     },
      //     error: function (oData, error) {
      //       //  sap.ui.core.BusyIndicator.hide();
      //       MessageToast.show("error");
      //     },
      //   });
      // },

      // To get the data clicking on relavent filters F4 
      handleValueHelp: function (oEvent) {

        oGModel = that.getModel("oGModel");
        var sId = oEvent.getParameter("id");
        var oPrdcharModel = new sap.ui.model.json.JSONModel();

        if (sId.includes("prod")) {
          that.byId("headSearchCB").setValue("");
          that.byId("idChar_NumCB").setValue("");
          var oList = this.getView().byId("idMasteraviewCB");
          oList.setModel(new sap.ui.model.json.JSONModel());

          var uniqueArray = that.removeDuplicates(that.oNumtypeData, 'PRODUCT_ID');

          oPrdcharModel.setData({
            aItems: uniqueArray
          })

          oGModel.setProperty("/Product", uniqueArray)
          sap.ui.getCore().byId("prodSlctListCB").setModel(oPrdcharModel)
          that._valueHelpDialogProd.open();

          var oList = this.getView().byId("idMasteraviewCB");
          oList.setModel(new sap.ui.model.json.JSONModel());
          var reset = that.oGModel.getProperty("/ClikedData");
          if (reset !== undefined) {
            that.onhandlePress();
            var oFCL = this.oView.getParent().getParent();
            oFCL.setLayout(sap.f.LayoutType.StartColumnFullScreen)
          };

        }
        else if (sId.includes("Char_Num")) {
          var oChar_Num = [];
          that.byId("idChar_NumCB").setValue("");
          var oprodInputCB = that.byId("prodInputCB").getValue();
          var oList = this.getView().byId("idMasteraviewCB");
          oList.setModel(new sap.ui.model.json.JSONModel());

          //  aResults getting data from  All char function(getCharvalMater)
          if (oprodInputCB == "") {
            var oChar_Num = Array.from(new Set(that.oNumtypeData.map(item => item.CHAR_DESC)))
              .map(CHAR_DESC => that.oNumtypeData.find(item => item.CHAR_DESC === CHAR_DESC));

            oPrdcharModel.setData({
              aItems: oChar_Num
            })
            sap.ui.getCore().byId("charNumList").setModel(oPrdcharModel)
            that._valueHelpDialogChar_num.open();
          }
          else {
            var oPrd = that.oNumtypeData.filter(function (item) {
              return item.PRODUCT_ID === oprodInputCB;
            });


            var oChar_Num = Array.from(new Set(oPrd.map(item => item.CHAR_DESC)))
              .map(CHAR_DESC => oPrd.find(item => item.CHAR_DESC === CHAR_DESC));

            oPrdcharModel.setData({
              aItems: oChar_Num
            })

            oGModel.setProperty("/Product", uniqueArray)
            sap.ui.getCore().byId("charNumList").setModel(oPrdcharModel)
            that._valueHelpDialogChar_num.open();

          }

          var oList = this.getView().byId("idMasteraviewCB");
          oList.setModel(new sap.ui.model.json.JSONModel());
          var reset = that.oGModel.getProperty("/ClikedData");
          if (reset !== undefined) {
            that.onhandlePress();
            var oFCL = this.oView.getParent().getParent();
            oFCL.setLayout(sap.f.LayoutType.StartColumnFullScreen)
          }
        }

      },

      // For selected Item in fragment
      handleSelection: function (oEvent) {
        var sId = oEvent.getParameter("id");
        if (sId.includes("prod")) {
          // that.onResetData();
          var oSelectedItem = oEvent.getParameters().selectedItem
          // oEvent.getParameters().listItems[0].getCells()[0];
          if (!oSelectedItem) {
            return;
          }
          that.byId("prodInputCB").setValue(oSelectedItem.getTitle());
          // if (that.oGModel.getProperty("/defaultProduct") !== (oSelectedItem.getTitle())) {
          //   that.byId("idVariant123CB").setModified(true);
          // }
          that.oGModel.setProperty("/setProduct", (oSelectedItem.getTitle()));
        }
        else if (sId.includes("charNum")) {
          //  that.onResetData();
          var oSelectedItem = oEvent.getParameters().selectedItem
          //oEvent.getParameters().listItems[0].getCells()[0];
          if (!oSelectedItem) {
            return;
          }
          that.byId("idChar_NumCB").setValue(oSelectedItem.getTitle());
          // if (that.oGModel.getProperty("/defaultComponent") !== (oSelectedItem.getTitle())) {
          //   that.byId("idVariant123CB").setModified(true);
          // }
          that.oGModel.setProperty("/setComponent", (oSelectedItem.getTitle()));
        }

        that.handleClose(oEvent);
      },


      // // Get the data from "getCharacteristics" enityset
      // getChar: function () {
      //   var oFilter = new sap.ui.model.Filter("CHAR_TYPE", sap.ui.model.FilterOperator.EQ, "NUM");
      //   that.getOwnerComponent().getModel("BModel").read("/getCharacteristics", {
      //     filters: [oFilter],
      //     success: function (oData) {
      //       var oCharResults = oData.results
      //       // var oCharResults = oData.results.filter(function (item) {
      //       //   return item.CHAR_TYPE === "NUM";
      //       // });
      //       that.oGModel.setProperty("/getCharResults", oCharResults);
      //     },
      //     error: function (oData, error) {
      //       //    sap.ui.core.BusyIndicator.hide();
      //       MessageToast.show("error");
      //     },
      //   });
      // },

      /**
        * This function is called when click on Go button.
       * @param {object} oEvent -the event information.
       */

      onGetData1: function (oEvent) {
        var Prod = this.byId("prodInputCB").getValue();
        var oCharNum = this.byId("idChar_NumCB").getValue();

        var filteredData;

        if (Prod && oCharNum) {
          // Both Prod and oCharNum are defined
          filteredData = this.oNumtypeData.filter(function (item) {
            return item.PRODUCT_ID === Prod && item.CHAR_DESC === oCharNum;
          });
        } else if (Prod) {
          // Only Prod is defined
          filteredData = this.oNumtypeData.filter(function (item) {
            return item.PRODUCT_ID === Prod;
          });
        } else if (oCharNum) {
          // Only oCharNum is defined
          filteredData = this.oNumtypeData.filter(function (item) {
            return item.CHAR_DESC === oCharNum;
          });
        } else {
          // Neither Prod nor oCharNum is defined
          filteredData = this.oNumtypeData;
        }

        // Remove duplicates based on CHAR_DESC
        var uniqueFilteredData = Array.from(new Set(filteredData.map(item => item.CHAR_DESC)))
          .map(CHAR_DESC => filteredData.find(item => item.CHAR_DESC === CHAR_DESC));

        // Store or process the filtered data
        this.filteredNumtypeData = uniqueFilteredData;

        // Set the model with the filtered data
        var oJSONModel1 = new sap.ui.model.json.JSONModel();
        oJSONModel1.setData({
          aItems: this.filteredNumtypeData
        });
        this.byId("idMasteraviewCB").setModel(oJSONModel1);
        // that.saveDefaultVariant();
      },


      /**
       * Called when 'Close/Cancel' button in any dialog is pressed.
       * Dialogs will be closed based on sId
       */
      handleClose: function (oEvent) {
        var sId = oEvent.getParameter("id");
        // Prodcut Dialog
        if (sId.includes("prod")) {

        }
        else if (sId.includes("charName")) {

        }
      },

      /**
       * This function is to refreshing Master page data.
       */
      refreshMaster: function () {
        this.onAfterRendering();
      },

      // onAftrRendering
      onAfterRendering: function () {
        that.skip = 0;
        that.getOwnerComponent().getModel("BModel").read("/getUserPreferences", {
          filters: [
            new Filter("PARAMETER", FilterOperator.EQ, "MAX_RECORDS")
          ],
          success: function (oData) {
            that.oGModel.setProperty("/MaxCount", oData.results[0].PARAMETER_VALUE);
            // that.getVariantData()
            that.getChars();

          },
          error: function (oData, error) {
            console.log(error)
          },
        });

      },

      getChars: function () {

        that.ogetChar = [];
        var char_type = "NUM"
        //  if (oCharNum.length > 0) {
        var oFilters = []
        var sFilter = new sap.ui.model.Filter({
          path: "CHAR_TYPE",
          operator: sap.ui.model.FilterOperator.EQ,
          value1: char_type,
        });
        oFilters.push(sFilter);
        var topCount = that.oGModel.getProperty("/MaxCount");
        that.getOwnerComponent().getModel("BModel").read("/getCharacteristics", {
          filters: oFilters,
          urlParameters: {
            "$skip": that.skip,
            "$top": topCount
          },
          success: function (oData) {
            if (topCount == oData.results.length) {
              that.skip += parseInt(topCount);
              that.ogetChar = that.ogetChar.concat(oData.results);
              that.oGModel.setProperty("/oChardesc", that.ogetChar);
              that.getChars();
            } else {
              that.skip = 0;
              that.ogetChar = that.ogetChar.concat(oData.results);
              that.oGModel.setProperty("/oChardesc", that.ogetChar);
              // var oJSONModel = new JSONModel()

              // oJSONModel.setData({
              //   aItems: that.ogetChar 
              // })
              // //  that.oList.setData(oData);
              // that.oList.setModel(oJSONModel);

            }
          },
          error: function (err) {
            MessageToast.show("Error Loading Data");
          }
        });
      },
      /**
     * Called when it routes to a page containing the item details.
     */
      onhandlePress: function (oEvent) {
        that.oGModel = this.getModel("oGModel");
        if (oEvent) {
          var sSelItem = oEvent.getSource().getSelectedItem().getBindingContext().getObject();
          // Set the selected values to get the details
          that.oGModel.setProperty("/ClikedData", sSelItem);
        }
        // if (!oEvent) {
        //   var sSelItem = "Reset"
        //   // Set the selected values to get the details
        //   that.oGModel.setProperty("/ClikedData", sSelItem);
        // }

        // Calling Item Detail page
        that.getOwnerComponent().runAsOwner(function () {
          if (!that.oDetailView) {
            try {
              that.oDetailView = sap.ui.view({
                viewName: "vcpapp.vcpappcharvaluebucket.view.ItemDetail",
                type: "XML",
              });
              that.bus.publish("flexible", "addDetailPage", that.oDetailView);
              that.bus.publish("nav", "toDetailPage", {
                viewName: that.oDetailView.getViewName(),
              });
            } catch (e) {
              that.oDetailView.onAfterRendering();
            }
          } else {
            that.bus.publish("nav", "toDetailPage", {
              viewName: that.oDetailView.getViewName(),
            });
          }
        });
      },


      /**
  * Called when something is entered into the search field.
  * @param {object} oEvent -the event information.
  */
      handleSearch: function (oEvent) {
        var sQuery =
          oEvent.getParameter("value") || oEvent.getParameter("newValue"),
          sId = oEvent.getParameter("id"),
          oFilters = [];
        // Check if search filter is to be applied
        sQuery = sQuery ? sQuery.trim() : "";
        // Location
        if (sId.includes("prod")) {
          if (sQuery !== "") {
            oFilters.push(
              new Filter({
                filters: [
                  new Filter("PRODUCT_ID", FilterOperator.Contains, sQuery),
                  new Filter("PROD_DESC", FilterOperator.Contains, sQuery)
                ],
                and: false,
              })
            );
          }
          sap.ui.getCore().byId("prodSlctListCB").getBinding("items").filter(oFilters)

        }
        else if (sId.includes("charNum")) {
          if (sQuery !== "") {
            oFilters.push(
              new Filter({
                filters: [
                  new Filter("CHAR_NUM", FilterOperator.Contains, sQuery),
                  new Filter("CHAR_DESC", FilterOperator.Contains, sQuery),
                ],
                and: false,
              })
            );
          }
          sap.ui.getCore().byId("charNumList").getBinding("items").filter(oFilters)

        }

        else if (sId.includes("headSearchCB")) {
          if (sQuery !== "") {
            oFilters.push(
              new Filter({
                filters: [
                  new Filter("CHAR_NAME", FilterOperator.Contains, sQuery),
                  new Filter("CHAR_DESC", FilterOperator.Contains, sQuery)
                  // new Filter("CLASS_NUM", FilterOperator.Contains, sQuery),
                ],
                and: false,
              })
            );
          }
          that.byId("idMasteraviewCB").getBinding("items").filter(oFilters);
        }
        else if (sId.includes("GenSearch")) {
          if (sQuery !== "") {
            oFilters.push(
              new Filter({
                filters: [
                  new Filter("VARIANTNAME", FilterOperator.Contains, sQuery),
                  new Filter("USER", FilterOperator.Contains, sQuery)
                ],
                and: false,
              })
            );
          }
          sap.ui.getCore().byId("varNameList").getBinding("items").filter(oFilters);
        }
      },

      /**
        * Variant code start from here.
        * @param {object} oEvent -the event information.
        */

      /**
     * This function is called when onInit .
     * @param {object} oEvent -the event information.
     */
      /*Getting variant view data*/
      getData: function () {
        // that.getVariantData();
      },

      getVariantData: function () {
        var ndData = [];
        var dData = [], uniqueName = [];
        that.uniqueName = [];
        sap.ui.core.BusyIndicator.show();
        var variantUser = this.getUser();
        var appName = this.getOwnerComponent().getManifestEntry("/sap.app/id");
        that.oGModel.setProperty("/UserId", variantUser);
        // Define the filters
        var oFilterAppName1 = new sap.ui.model.Filter("APPLICATION_NAME", sap.ui.model.FilterOperator.EQ, appName);
        var oFilterUser = new sap.ui.model.Filter("USER", sap.ui.model.FilterOperator.EQ, variantUser);

        var oFilterAppName2 = new sap.ui.model.Filter("APPLICATION_NAME", sap.ui.model.FilterOperator.EQ, appName);
        var oFilterScope = new sap.ui.model.Filter("SCOPE", sap.ui.model.FilterOperator.EQ, "Public");

        var oFilterAppName3 = new sap.ui.model.Filter("APPLICATION_NAME", sap.ui.model.FilterOperator.EQ, 'DefaultSingle');
        var oFilterUser1 = new sap.ui.model.Filter("USER", sap.ui.model.FilterOperator.EQ, variantUser);

        var oFilterCondition1 = new sap.ui.model.Filter({
          filters: [oFilterAppName1, oFilterUser],
          and: true // Combine with AND
        });

        var oFilterCondition2 = new sap.ui.model.Filter({
          filters: [oFilterAppName2, oFilterScope],
          and: true // Combine with AND
        });

        var oFilterCondition3 = new sap.ui.model.Filter({
          filters: [oFilterAppName3, oFilterUser1],
          and: true // Combine with AND
        });

        var oFinalFilter = new sap.ui.model.Filter({
          filters: [oFilterCondition1, oFilterCondition2, oFilterCondition3],
          and: false // Combine with OR
        });

        this.getOwnerComponent().getModel("BModel").read("/getVariantHeader", {
          filters: [oFinalFilter],
          success: function (oData) {
            that.oGModel.setProperty("/headerDetails", oData.results);
            if (oData.results.length === 0) {
              that.oGModel.setProperty("/variantDetails", "");
              that.oGModel.setProperty("/fromFunction", "X");
              uniqueName.unshift({
                "VARIANTNAME": "Standard",
                "VARIANTID": "0",
                "DEFAULT": "Y",
                "REMOVE": false,
                "CHANGE": false,
                "USER": "SAP",
                "SCOPE": "Public"
              })
              that.oGModel.setProperty("/viewNames", uniqueName);
              that.oGModel.setProperty("/defaultDetails", "");
              that.viewDetails.setData({
                items12: uniqueName
              });
              that.varianNames = uniqueName;
              that.byId("idVariant123CB").setModel(that.viewDetails);
              that.UniqueDefKey = uniqueName[0].VARIANTID;
              that.byId("idVariant123CB").setDefaultKey(uniqueName[0].VARIANTID);
              that.byId("idVariant123CB").setSelectedKey(uniqueName[0].VARIANTID);
              var Default = "Standard";
              if (that.oGModel.getProperty("/newVaraintFlag") === "X") {
                var newVariant = that.oGModel.getProperty("/newVariant");
                that.handleSelectPress(newVariant[0].VARIANTNAME);
                that.oGModel.setProperty("/newVaraintFlag", "");
              } else {
                that.handleSelectPress(Default);
              }
            }
            else {
              for (var i = 0; i < oData.results.length; i++) {
                if (oData.results[i].DEFAULT === "Y" && oData.results[i].USER === variantUser) {
                  dData.push(oData.results[i]);
                  that.UniqueDefKey = oData.results[i].VARIANTID;
                  that.byId("idVariant123CB").setDefaultKey((oData.results[i].VARIANTID));
                  that.byId("idVariant123CB").setSelectedKey((oData.results[i].VARIANTID))
                }
                if (oData.results[i].USER !== variantUser) {
                  oData.results[i].CHANGE = false;
                  oData.results[i].REMOVE = false;
                  oData.results[i].ENABLE = false;
                }
                ndData.push(oData.results[i]);
              }

              if (dData.length > 0) {
                that.oGModel.setProperty("/defaultVariant", dData);
              }
              that.oGModel.setProperty("/VariantData", ndData);

              that.getTotalVariantDetails();
            }
          },
          error: function (oData, error) {
            sap.ui.core.BusyIndicator.hide();
            MessageToast.show("error while loading variant details");
          },
        });
      },
      getTotalVariantDetails: function () {
        var aData = [], uniqueName = [], details = {}, defaultDetails = [], oFilters = [];
        var headerData = that.oGModel.getProperty("/VariantData");
        if (headerData.length > 0) {
          for (var i = 0; i < headerData.length; i++) {
            oFilters.push(new Filter("VARIANTID", FilterOperator.EQ, headerData[i].VARIANTID));
          }
        }
        var userVariant = that.oGModel.getProperty("/UserId");
        this.getOwnerComponent().getModel("BModel").read("/getVariant", {
          filters: [oFilters],
          success: function (oData) {
            that.oGModel.setProperty("/fieldDetails", oData.results);
            var variantNewData = oData.results;
            aData = variantNewData.map(item1 => {
              const item2 = headerData.find(item2 => item2.VARIANTID === item1.VARIANTID);
              return item2 ? { ...item1, ...item2 } : { ...item1 };
            });
            that.oGModel.setProperty("/variantDetails", aData);
            if (aData.length > 0) {
              aData = aData.filter(id => id.VARIANTNAME !== "defaultSingle" && id.APPLICATION_NAME !== "DefaultSingle")
              uniqueName = that.removeDuplicatevariant(aData, "VARIANTNAME");
              that.oGModel.setProperty("/saveBtn", "");
              for (var k = 0; k < uniqueName.length; k++) {
                if (uniqueName[k].DEFAULT === "Y" && uniqueName[k].USER === userVariant) {
                  var Default = uniqueName[k].VARIANTNAME;
                  details = {
                    "VARIANTNAME": uniqueName[k].VARIANTNAME,
                    "VARIANTID": uniqueName[k].VARIANTID,
                    "USER": uniqueName[k].USER,
                    "DEFAULT": "N"
                  };
                  defaultDetails.push(details);
                  details = {};
                }
              }
            }

            that.oGModel.setProperty("/fromFunction", "X");
            if (Default) {
              uniqueName.unshift({
                "VARIANTNAME": "Standard",
                "VARIANTID": "0",
                "DEFAULT": "N",
                "REMOVE": false,
                "CHANGE": false,
                "USER": "SAP",
                "SCOPE": "Public"
              })
              that.oGModel.setProperty("/viewNames", uniqueName);
              that.variantModel.setData({
                items12: uniqueName
              });
              that.varianNames = uniqueName;
              that.oGModel.setProperty("/defaultDetails", defaultDetails);
              that.byId("idVariant123CB").setModel(that.variantModel);
              if (that.oGModel.getProperty("/newVaraintFlag") === "X") {
                var newVariant = that.oGModel.getProperty("/newVariant");
                that.handleSelectPress(newVariant[0].VARIANTNAME);
                if (newVariant[0].DEFAULT === "Y") {
                  that.UniqueDefKey = newVariant[0].VARIANTID;
                  that.byId("idVariant123CB").setDefaultKey((newVariant[0].VARIANTID));
                }
                that.byId("idVariant123CB").setSelectedKey((newVariant[0].VARIANTID))
                that.oGModel.setProperty("/newVaraintFlag", "");
              } else {
                that.handleSelectPress(Default);
              }
            } else {
              uniqueName.unshift({
                "VARIANTNAME": "Standard",
                "VARIANTID": "0",
                "DEFAULT": "Y",
                "REMOVE": false,
                "CHANGE": false,
                "USER": "SAP",
                "SCOPE": "Public"
              })
              that.oGModel.setProperty("/viewNames", uniqueName);
              that.oGModel.setProperty("/defaultDetails", "");

              that.viewDetails.setData({
                items12: uniqueName
              });
              that.varianNames = uniqueName;
              that.byId("idVariant123CB").setModel(that.viewDetails);
              var Default = "Standard";
              if (that.oGModel.getProperty("/newVaraintFlag") === "X") {
                var newVariant = that.oGModel.getProperty("/newVariant");
                that.handleSelectPress(newVariant[0].VARIANTNAME);
                if (newVariant[0].DEFAULT === "Y") {
                  that.UniqueDefKey = newVariant[0].VARIANTID;
                  that.byId("idVariant123CB").setDefaultKey((newVariant[0].VARIANTID));
                }
                that.byId("idVariant123CB").setSelectedKey((newVariant[0].VARIANTID))
                that.oGModel.setProperty("/newVaraintFlag", "");
              } else {
                that.UniqueDefKey = uniqueName[0].VARIANTID;
                that.byId("idVariant123CB").setDefaultKey((uniqueName[0].VARIANTID));
                that.byId("idVariant123CB").setSelectedKey((uniqueName[0].VARIANTID));
                that.handleSelectPress(Default);
              }
            }

          },
          error: function (oData, error) {
            sap.ui.core.BusyIndicator.hide()
            MessageToast.show("error while loading variant details");
          },
        });
      },
      handleSelectPress: function (oEvent) {
        sap.ui.core.BusyIndicator.show();
        var oProd, oCharNum, custToken = [];
        that.locProdFilters = [];
        that.finaloTokens = [];
        var oTableItems = that.oGModel.getProperty("/variantDetails");
        that.byId("idVariant123CB").setModified(false);
        var appName = this.getOwnerComponent().getManifestEntry("/sap.app/id");
        that.oGModel.setProperty("/setProduct", '');
        that.oGModel.setProperty("/setComponent", '');
        that.oGModel.setProperty("/defaultProduct", "");
        that.oGModel.setProperty("/defaultComponent", []);
        if (that.oGModel.getProperty("/fromFunction") === "X") {
          that.oGModel.setProperty("/fromFunction", "");
          that.selectedApp = oEvent;
          that.oGModel.setProperty("/variantName", that.selectedApp);
        }
        else {
          that.selectedApp = oEvent.getSource().getTitle().getText();
          that.oGModel.setProperty("/variantName", that.selectedApp);
        }
        if (that.selectedApp !== "Standard") {
          for (var i = 0; i < oTableItems.length; i++) {
            if (that.selectedApp === oTableItems[i].VARIANTNAME && oTableItems[i].APPLICATION_NAME === appName) {
              if (oTableItems[i].FIELD.includes("Product")) {
                oProd = oTableItems[i].VALUE;
                that.oGModel.setProperty("/defaultProduct", oProd);
                var sFilter = new sap.ui.model.Filter({
                  path: "PRODUCT_ID",
                  operator: sap.ui.model.FilterOperator.EQ,
                  value1: oTableItems[i].VALUE,
                });
                that.locProdFilters.push(sFilter);

              }
              else if (oTableItems[i].FIELD.includes("Characteristic")) {
                oCharNum = oTableItems[i].VALUE;
                that.oGModel.setProperty("/defaultComponent", oCharNum);
                var sFilter = new sap.ui.model.Filter({
                  path: "CHAR_NUM",
                  operator: sap.ui.model.FilterOperator.EQ,
                  value1: oTableItems[i].VALUE,
                });
                that.locProdFilters.push(sFilter);

              }

            }
          }
          that.byId("prodInputCB").setValue(oProd);
          this._valueHelpDialogProd
            .getAggregation("_dialog")
            .getContent()[1]
            .removeSelections();
          this._valueHelpDialogChar_num
            .getAggregation("_dialog")
            .getContent()[1]
            .removeSelections();
          if (oProd) {
            that.oGModel.setProperty("/setProduct", oProd);
            that.byId("idChar_NumCB").setValue();
          }
          if (oCharNum) {
            that.byId("idChar_NumCB").setValue(oCharNum);
            that.oGModel.setProperty("/setComponent", oCharNum);
          }
          sap.ui.core.BusyIndicator.hide();
        }
        else {
          // let headerDetails = that.oGModel.getProperty("/headerDetails").filter(id => id.APPLICATION_NAME == "DefaultMulti" && id.VARIANTNAME == "defaultMulti");
          // if (headerDetails.length > 0) {
          //   var oTableItems = that.oGModel.getProperty("/fieldDetails").filter(id => id.VARIANTID == headerDetails[0].VARIANTID);
          //    for (var i = 0; i < oTableItems.length; i++) {
          //     if (oTableItems[i].FIELD.includes("Config Product")) {
          //       oProd = oTableItems[i].VALUE;
          //       that.oGModel.setProperty("/defaultProduct", oProd);
          //       var sFilter = new sap.ui.model.Filter({
          //         path: "PRODUCT_ID",
          //         operator: sap.ui.model.FilterOperator.EQ,
          //         value1: oTableItems[i].VALUE,
          //       });
          //       that.locProdFilters.push(sFilter);

          //     }
          //     else if (oTableItems[i].FIELD.includes("Characteristic Description")) {
          //       oCharNum = oTableItems[i].VALUE;
          //       that.oGModel.setProperty("/defaultComponent", oCharNum);
          //       var sFilter = new sap.ui.model.Filter({
          //         path: "CHAR_NUM",
          //         operator: sap.ui.model.FilterOperator.EQ,
          //         value1: oTableItems[i].VALUE,
          //       });
          //       that.locProdFilters.push(sFilter);
          //   }
          // }
          // that.byId("prodInputCB").setValue(oProd);
          // this._valueHelpDialogProd
          //   .getAggregation("_dialog")
          //   .getContent()[1]
          //   .removeSelections();
          // this._valueHelpDialogChar_num
          //   .getAggregation("_dialog")
          //   .getContent()[1]
          //   .removeSelections();
          // if (oProd) {
          //   that.oGModel.setProperty("/setProduct", oProd);
          //   that.byId("idChar_NumCB").setValue();
          // }
          // if (oCharNum) {
          //   that.byId("idChar_NumCB").setValue(oCharNum);
          //   that.oGModel.setProperty("/setComponent", oCharNum);
          // }
            
          // }else{
            //do nothing
            that.onResetData()
          // }
          sap.ui.core.BusyIndicator.hide();
           
          }
        },

        onCreate: function (oEvent) {
          sap.ui.core.BusyIndicator.show();
          var array = [];
          var details = {};
          var sProduct = that.byId("prodInputCB").getValue();
          var Field1 = that.byId("prodInputCB").getParent().getItems()[0].getText();
          var sCharNum = that.byId("idChar_NumCB").getValue();
          var Field2 = that.byId("idChar_NumCB").getParent().getItems()[0].getText();
          var varName = oEvent.getParameters().name;
          var sDefault = oEvent.getParameters().def;
          var appName = this.getOwnerComponent().getManifestEntry("/sap.app/id");
          if (!sProduct && !sCharNum) {
            sap.ui.core.BusyIndicator.hide();
            return MessageToast.show("No values selected in filters Product & Characteristic")
          }

          if (varName) {
            if (sDefault && that.oGModel.getProperty("/defaultDetails").length > 0) {
              var defaultChecked = "Y";
              this.getOwnerComponent().getModel("BModel").callFunction("/updateVariant", {
                method: "GET",
                urlParameters: {
                  VARDATA: JSON.stringify(that.oGModel.getProperty("/defaultDetails"))
                },
                success: function (oData) {
                },
                error: function (error) {
                  MessageToast.show("Failed to create variant");
                },
              });

            }
            else if (sDefault && that.oGModel.getProperty("/defaultDetails").length === 0) {
              var defaultChecked = "Y";
            }
            else {
              var defaultChecked = "N";
            }
            if (oEvent.getParameters().public) {
              var Scope = "Public";
            }
            else {
              var Scope = "Private";
            }
            if (sProduct) {
              details = {
                Field: Field1,
                FieldCenter: (1).toString(),
                Value: sProduct,
                Default: defaultChecked
              }
              array.push(details);
            }
            if (sCharNum) {
              details = {
                Field: Field2,
                FieldCenter: (1).toString(),
                Value: sCharNum,
                Default: defaultChecked
              }
              array.push(details);
            }

            if (!oEvent.getParameters().overwrite) {
              for (var j = 0; j < array.length; j++) {
                array[j].IDNAME = varName;
                array[j].App_Name = appName;
                array[j].SCOPE = Scope;
              }
              var flag = "X";
            }
            else {
              var flag = "E";
              for (var j = 0; j < array.length; j++) {
                array[j].ID = oEvent.getParameters().key;
                array[j].IDNAME = varName;
                array[j].App_Name = appName;
                array[j].SCOPE = Scope;
              }
            }
            //    console.log(JSON.stringify(array));
            this.getOwnerComponent().getModel("BModel").callFunction("/createVariant", {
              method: "GET",
              urlParameters: {
                Flag: flag,
                USER: (that.oGModel.getProperty("/UserId")),
                VARDATA: JSON.stringify(array)
              },
              success: function (oData) {
                that.oGModel.setProperty("/newVariant", oData.results);
                that.oGModel.setProperty("/newVaraintFlag", "X");
                that.byId("idVariant123CB").setModified(false);
                that.onAfterRendering();
                //  that.getData();
              },
              error: function (error) {
                sap.ui.core.BusyIndicator.hide();
                MessageToast.show("Failed to create variant");
              },
            });
          }
          else {
            sap.ui.core.BusyIndicator.hide();
            MessageToast.show("Please fill View Name");
          }
        },
        /**On press of save in manage fragment */
        onManage: function (oEvent) {
          sap.ui.core.BusyIndicator.show();
          var oDelted = {}, deletedArray = [], count = 0;
          var totalVariantData = that.oGModel.getProperty("/VariantData");
          var selected = oEvent.getParameters();
          var variantUser = this.getUser();
          if (selected.def) {
            totalVariantData.filter(item1 => {
              if (JSON.parse(selected.def) === item1.VARIANTID && item1.USER !== variantUser) {
                count++
              }
            })
          }
          if (count > 0) {
            sap.ui.core.BusyIndicator.hide();
            that.viewDetails.setData({
              items12: that.varianNames
            });
            that.byId("idVariant123CB").setModel(that.viewDetails);
            that.byId("idVariant123CB").setDefaultKey(that.UniqueDefKey);
            return MessageToast.show("Variant doesn't belong to logged in user. Cannot make changes to this Variant");
          }
          //Delete the selected variant names
          if (selected.deleted) {
            selected.deleted.forEach(item1 => {
              totalVariantData.forEach(item2 => {
                if (JSON.parse(item1) === item2.VARIANTID) {
                  oDelted = {
                    ID: item2.VARIANTID,
                    NAME: item2.VARIANTNAME
                  };
                  deletedArray.push(oDelted);
                }
              })
            });
            if (deletedArray.length > 0) {
              that.deleteVariant(deletedArray)
            }
          }
          //Updating the default variants
          if (selected.def) {
            //If selected default is not standard
            if (JSON.parse(selected.def) !== 0) {
              //Update the existing default to a new default
              var defaultVariant = totalVariantData.filter(item => item.DEFAULT === "Y");
              if (defaultVariant.length > 0) {
                defaultVariant[0].DEFAULT = "N";
                that.getView().getModel("BModel").callFunction("/updateVariant", {
                  method: "GET",
                  urlParameters: {
                    VARDATA: JSON.stringify(defaultVariant)
                  },
                  success: function (oData) {
                    var newDefault = totalVariantData.filter(item => item.VARIANTID === JSON.parse(selected.def));
                    newDefault[0].DEFAULT = "Y";
                    that.getView().getModel("BModel").callFunction("/updateVariant", {
                      method: "GET",
                      urlParameters: {
                        VARDATA: JSON.stringify(newDefault)
                      },
                      success: function (oData) {
                        that.onAfterRendering();
                        // sap.ui.core.BusyIndicator.hide();
                      },
                      error: function (error) {
                        MessageToast.show("Failed to update variant");
                      },
                    });
                  },
                  error: function (error) {
                    sap.ui.core.BusyIndicator.hide();
                    MessageToast.show("Failed to update variant");
                  },
                });

              }
              else {
                var selectedVariant = totalVariantData.filter(item => item.VARIANTID === JSON.parse(selected.def));
                selectedVariant[0].DEFAULT = "Y";
                that.getView().getModel("BModel").callFunction("/updateVariant", {
                  method: "GET",
                  urlParameters: {
                    VARDATA: JSON.stringify(selectedVariant)
                  },
                  success: function (oData) {
                    that.onAfterRendering();
                    // sap.ui.core.BusyIndicator.hide();
                  },
                  error: function (error) {
                    sap.ui.core.BusyIndicator.hide();
                    MessageToast.show("Failed to update variant");
                  },
                });
              }
            }
            //If selected default is standard then remove the existing default variant
            else {
              var defaultItem = totalVariantData.filter(item => item.DEFAULT === "Y");
              defaultItem[0].DEFAULT = "N";
              that.getView().getModel("BModel").callFunction("/updateVariant", {
                method: "GET",
                urlParameters: {
                  VARDATA: JSON.stringify(defaultItem)
                },
                success: function (oData) {
                  that.onAfterRendering();
                  // sap.ui.core.BusyIndicator.hide();
                },
                error: function (error) {
                  sap.ui.core.BusyIndicator.hide();
                  MessageToast.show("Failed to update variant");
                },
              });
            }
          }

          sap.ui.core.BusyIndicator.hide();
        },
        deleteVariant: function (oEvent) {
          var deletedItems = JSON.stringify(oEvent);
          that.getView().getModel("BModel").callFunction("/createVariant", {
            method: "GET",
            urlParameters: {
              Flag: "D",
              USER: that.oGModel.getProperty("/UserId"),
              VARDATA: deletedItems
            },
            success: function (oData) {
              that.deletedArray = [];
            },
            error: function (error) {
              sap.ui.core.BusyIndicator.hide();
              MessageToast.show("Failed to delete variant");
            },
          });
        },


        /**
         * Saving the public/private property on click of save in VariantNames fragment.
         */
        onFilterSelect: function (oEvent) {
          var key = that.oGModel.getProperty("/idSaveBtn");
          that.selectedKey = oEvent.getParameters().selectedKey;
          sap.ui.getCore().byId("idIconTabBar").setSelectedKey(that.selectedKey);
          // }
          if (that.selectedKey === "Favourites") {
            if (that.uniqueFavName) {
              that.variantFavModel.setData({
                items1: that.uniqueFavName
              });
            }
            else {
              that.variantFavModel.setData({
                items1: []
              });
            }
            sap.ui.getCore().byId("idMatListCB").setModel(that.variantFavModel);
            that.oGModel.setProperty("/Favourite", "X");
            if (key === "Y") {
              for (var i = 0; i < that.uniqueFavName.length; i++) {
                if (that.selectedID === that.uniqueFavName[i].VARIANTNAME) {
                  sap.ui.getCore().byId("idSaveCB").setVisible(true);
                  sap.ui.getCore().byId("idSaveCB").setType("Emphasized");
                }
                else {
                  sap.ui.getCore().byId("idSaveCB").setVisible(false);
                }
              }
            }
          }
          else {
            that.viewDetails.setData({
              items1: that.uniqueName
            });
            sap.ui.getCore().byId("idMatListCB").setModel(that.viewDetails);
            that.oGModel.setProperty("/Favourite", "");
            if (key === "Y") {
              for (var i = 0; i < that.uniqueName.length; i++) {
                if (that.selectedID === that.uniqueName[i].VARIANTNAME) {
                  sap.ui.getCore().byId("idSaveCB").setVisible(true);
                  sap.ui.getCore().byId("idSaveCB").setType("Emphasized");
                }
                else {
                  sap.ui.getCore().byId("idSaveCB").setVisible(false);
                }
              }
            }
          }
        },



        removeDuplicates: function (array, propertyName) {
          return Array.from(new Set(array.map(obj => obj[propertyName]))).map(value => {
            return array.find(obj => obj[propertyName] === value);
          });
        },

        removeDuplicatevariant: function (array, key) {
          var check = new Set();
          return array.filter(obj => !check.has(obj[key]) && check.add(obj[key]));
        },

        //     removeDuplicate(array, key) {
        //   var check = new Set();
        //   return array.filter(obj => !check.has(obj[key]) && check.add(obj[key]));
        // },

        // removeDuplicatemultiple: function (array, keys) {
        //   const filtered = array.filter(
        //     (s => o =>
        //       (k => !s.has(k) && s.add(k))
        //         (keys.map(k => o[k]).join('|'))
        //     )
        //       (new Set)
        //   );
        //   return filtered;
        // },
        onResetData: function () {
          that.byId("prodInputCB").setValue("")
          that.byId("idChar_NumCB").setValue("")
          that.byId("headSearchCB").setValue("")
          var oList = this.getView().byId("idMasteraviewCB");
          oList.setModel(new sap.ui.model.json.JSONModel());
          var reset = that.oGModel.getProperty("/ClikedData");
          if (reset !== undefined) {
            that.onhandlePress();
            var oFCL = this.oView.getParent().getParent();
            oFCL.setLayout(sap.f.LayoutType.StartColumnFullScreen)
          }
        },
        saveDefaultVariant:function(){
          sap.ui.core.BusyIndicator.show();
          var array = [];
          var details = {};
          var sProduct = that.byId("prodInputCB").getValue();
          var Field1 = that.byId("prodInputCB").getParent().getItems()[0].getText();
          var sCharNum = that.byId("idChar_NumCB").getValue();
          var Field2 = that.byId("idChar_NumCB").getParent().getItems()[0].getText();
          if (!sProduct && !sCharNum) {
            sap.ui.core.BusyIndicator.hide();
            return;
          }
            if (sProduct) {
              details = {
                Field: Field1,
                FieldCenter: (1).toString(),
                Value: sProduct
              }
              array.push(details);
            }
            if (sCharNum) {
              details = {
                Field: Field2,
                FieldCenter: (1).toString(),
                Value: sCharNum
              }
              array.push(details);
            }
              var flag = "N";
              for (var j = 0; j < array.length; j++) {
                array[j].IDNAME = "defaultSingle";
                array[j].App_Name = "DefaultSingle";
                array[j].SCOPE = "Global";
              }
            //    console.log(JSON.stringify(array));
            this.getOwnerComponent().getModel("BModel").callFunction("/createVariant", {
              method: "GET",
              urlParameters: {
                Flag: flag,
                USER: (that.oGModel.getProperty("/UserId")),
                VARDATA: JSON.stringify(array)
              },
              success: function (oData) {
                sap.ui.core.BusyIndicator.hide();
              },
              error: function (error) {
                sap.ui.core.BusyIndicator.hide();
                MessageToast.show("Failed to create global variant");
              },
            });
          }
    
      })
  })