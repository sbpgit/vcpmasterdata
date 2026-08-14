sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/m/Token",
    "sap/ui/core/Fragment",
    "sap/m/MenuItem",
    "sap/ui/export/Spreadsheet",
    "sap/ui/export/library",
    "sap/m/MessageToast",
    "../model/formatter"
], (Controller, JSONModel, Filter, FilterOperator, Token, Fragment, MenuItem, Spreadsheet, exportLibrary, MessageToast, formatter) => {
    "use strict";
    var that;
    return Controller.extend("vcpapp.locationproduts.controller.Home", {
        formatter: formatter,
        onInit() {
            that = this;

            that.oGModel = that.getOwnerComponent().getModel("oGModel");
            that.oModel = that.getOwnerComponent().getModel("BModel");

            this._oCore = sap.ui.getCore();
            if (!that._valueHelpDialogLoc) {
                that._valueHelpDialogLoc = sap.ui.xmlfragment(
                    "vcpapp.locationproduts.view.LocationDialog",
                    that
                );
                that.getView().addDependent(that._valueHelpDialogLoc);
            }
            if (!that._valueHelpDialogProd) {
                that._valueHelpDialogProd = sap.ui.xmlfragment(
                    "vcpapp.locationproduts.view.ProductDialog",
                    this
                );
                that.getView().addDependent(that._valueHelpDialogProd);
            }

            if (!that._valueHelpDialogMrpType) {
                that._valueHelpDialogMrpType = sap.ui.xmlfragment(
                    "vcpapp.locationproduts.view.MrpType",
                    this
                );
                that.getView().addDependent(that._valueHelpDialogMrpType);
            }
            if (!that._valueHelpDialogMrpGroup) {
                that._valueHelpDialogMrpGroup = sap.ui.xmlfragment(
                    "vcpapp.locationproduts.view.MrpGroup",
                    this
                );
                that.getView().addDependent(that._valueHelpDialogMrpGroup);
            }


            if (!that.settingDialog) {
                that.settingDialog = sap.ui.xmlfragment(
                    "vcpapp.locationproduts.view.setting", this);
                that.getView().addDependent(this.settingDialog);
            }
            if (!that.exportDialog) {
                that.exportDialog = sap.ui.xmlfragment(
                    "vcpapp.locationproduts.view.exportFrag", this);
                that.getView().addDependent(that.exportDialog);
            }
            this.calculateDynamicRowCount();
            window.addEventListener("resize", this.calculateDynamicRowCount.bind(this));
        },
        calculateDynamicRowCount: function () {
            const oTable = this.getView().byId("reviewTableLP");

            if (!oTable) return;
            const HEADER_HEIGHT = 280;
            const ROW_HEIGHT = 38;

            const screenHeight = window.innerHeight;
            const availableHeight = screenHeight - HEADER_HEIGHT;

            const rowCount = Math.floor(availableHeight / ROW_HEIGHT);

            oTable.setVisibleRowCount(rowCount);
        },
        getUser: function () {
            var vUser;
            if (!sap.ushell) {
                vUser = "";
            }
            else if (sap.ushell.Container) {
                let email = sap.ushell.Container.getService("UserInfo").getUser().getEmail();
                vUser = (email) ? email : "";
            }
             if(!vUser){
                vUser='null';
            }
            return vUser;
        },

        onAfterRendering: function () {
            var that = this;
            that.data = [];
            that.newFilterData = [];
            that.aFilters = [];
            // that.aCombinedData = []
            that.skip = 0;
            that.getOwnerComponent().getModel("BModel").read("/getUserPreferences", {
                filters: [
                    new Filter("PARAMETER", FilterOperator.EQ, "MAX_RECORDS")
                ],
                success: function (oData) {
                    sap.ui.core.BusyIndicator.show();
                    var topCount = oData.results[0].PARAMETER_VALUE;
                    that.oGModel.setProperty("/MaxCount", topCount);
                    that.oLocList = sap.ui.getCore().byId("LocSlctListLP");
                    that.oProdList = sap.ui.getCore().byId("prodSlctListLP");
          
                    that.oLoc = that.byId("locInput");
                    that.oProd = that.byId("prodInput");

                    that.oMrpTypeList = sap.ui.getCore().byId("MrpTypeList");
                    that.oMrpGroup = sap.ui.getCore().byId("MrpGroupList");


                    that.oMrpType = that.byId("MrpTypeInput");
                    that.oMrpGrp = that.byId("MrpgrpInput");

                    // sap.ui.core.BusyIndicator.show();
                    that.getData()
                    //         that.oModel.read("/getLocProd", {
                    //             urlParameters: {
                    //                 "$skip": that.skip,
                    //                 "$top": topCount
                    //             },
                    //             success: function (oData) {
                    //                 sap.ui.core.BusyIndicator.hide();
                    //       if (oData.results && Array.isArray(oData.results)) {
                    //                     if (topCount == oData.results.length) {
                    //                         that.skip += parseInt(topCount);
                    //                         that.data = that.data.concat(oData.results);
                    //                         that.oGModel.setProperty("/locationProductData", that.data); 
                    //                         that.onAfterRendering();  
                    //                     } else {
                    //                         that.skip = 0;
                    //                         that.data = that.data.concat(oData.results);
                    //                         that.oGModel.setProperty("/locationProductData", that.data); 

                    //                   that.oTable = that.byId("reviewTableLP");
                    //                     var oTableModel = new JSONModel();
                    //                     oTableModel.setData({
                    //                         results: that.data, 
                    //                     });
                    //                     that.oTable.setModel(oTableModel);

                    //                   let alocs = that.removeDuplicate(that.data, 'LOCATION_ID'); 
                    //                     var locationMOdel = new JSONModel();
                    //                     locationMOdel.setData({
                    //                         results: alocs,
                    //                     });

                    //                     if (that.oLocList) {
                    //                         that.oLocList.setModel(locationMOdel);
                    //                     }

                    //                     let aProds = that.removeDuplicate(that.data, 'PRODUCT_ID'); 
                    //                     var productMOdel = new JSONModel();
                    //                     productMOdel.setData({
                    //                         results: aProds,
                    //                     });

                    //                     if (that.oProdList) {
                    //                         that.oProdList.setModel(productMOdel);
                    //                     }

                    //                 } 
                    //             }else {
                    //                    MessageToast.show("Error: No data found.");
                    //                 }
                    //             },
                    //             error: function (error) {
                    //                 sap.ui.core.BusyIndicator.hide();
                    //                 MessageToast.show("Error retrieving location and product data");
                    //             },
                    //         });
                    //     },
                    //     error: function (oData, error) {
                    //         sap.ui.core.BusyIndicator.hide();
                    //         MessageToast.show("Error retrieving user preferences: " + (error.message || "Unknown error"));
                    //     },
                    // });
                },
                error: function (oData, error) {
                    sap.ui.core.BusyIndicator.hide();
                    MessageToast.show("Error ");
                },
            });
        },
        removeDuplicate: function (array, key) {
            var check = new Set();
            return array.filter(obj => !check.has(obj[key]) && check.add(obj[key]));
        },

        getData: function () {
            var that = this;
            var topCount = that.oGModel.getProperty("/MaxCount");

            that.oModel.read("/getLocProd", {
                headers: {
                "x-user-id": this.getUser()
                },
                success: function (oData) {
                    sap.ui.core.BusyIndicator.hide();
                    if (oData.results && Array.isArray(oData.results)) {
                        if (topCount == oData.results.length) {
                            that.skip += parseInt(topCount);
                            that.data = that.data.concat(oData.results);
                            that.oGModel.setProperty("/locationProductData", that.data);
                            that.getData();
                        } else {
                            that.skip = 0;
                            that.data = that.data.concat(oData.results);
                            that.oAllData = that.data
                            that.oGModel.setProperty("/locationProductData", that.data);

                            that.oTable = that.byId("reviewTableLP");
                            // let gAlLocas = that.removeDuplicate(that.data,['LOCATION_ID'])
                            // console.log(gAlLocas)
                            var oTableModel = new JSONModel();
                            oTableModel.setData({
                                results: that.data,
                            });
                            that.oTable.setModel(oTableModel);

                            let alocs = that.removeDuplicate(that.data, 'LOCATION_ID');
                            var locationMOdel = new JSONModel();
                            locationMOdel.setSizeLimit(alocs.length)
                            locationMOdel.setData({
                                results: alocs,
                            });

                            if (that.oLocList) {
                                that.oLocList.setModel(locationMOdel);
                            }

                            let aProds = that.removeDuplicate(that.data, 'PRODUCT_ID');

                            var productMOdel = new JSONModel();
                            productMOdel.setSizeLimit(aProds.length);
                            productMOdel.setData({
                                results: aProds,
                            });

                            if (that.oProdList) {
                                that.oProdList.setModel(productMOdel);
                            }

                              let mrptypes = that.removeDuplicate(that.data, 'MRP_TYPE');
                            let getFilteredmrpTypes = mrptypes.filter(i => i.MRP_TYPE != null)
                            let mrpgrps = that.removeDuplicate(that.data, 'MRP_GROUP');
                            let getFilteredmrpGrps = mrpgrps.filter(i => i.MRP_GROUP != null && i.MRP_GROUP != "" )
                             var mrptypesMOdel = new JSONModel();
                            mrptypesMOdel.setSizeLimit(getFilteredmrpTypes.length)
                            mrptypesMOdel.setData({
                                results: getFilteredmrpTypes,
                            });

                            if (that.oMrpTypeList) {
                                that.oMrpTypeList.setModel(mrptypesMOdel);
                            }

                            var mrpgroupMOdel = new JSONModel();

                            mrpgroupMOdel.setSizeLimit(getFilteredmrpGrps.length)

                            mrpgroupMOdel.setData({
                                results: getFilteredmrpGrps,
                            });

                            if (that.oMrpGroup) {
                                that.oMrpGroup.setModel(mrpgroupMOdel);
                            }

                          

                

                            // that.getAllLocData();

                        }
                        // that.getVariantData();
                    } else {
                        MessageToast.show("Error: No data found.");
                    }
                },
                error: function (error) {
                    sap.ui.core.BusyIndicator.hide();
                    MessageToast.show("Error retrieving location and product data");
                },

            });
        },
        getAllLocData: function () {
            var topCount = that.oGModel.getProperty("/MaxCount");

            that.oModel.read("/getfactorylocdesc", {
                urlParameters: {
                    "$skip": that.skip,
                    "$top": topCount
                },
                success: function (oData) {
                    sap.ui.core.BusyIndicator.hide();
                    if (oData.results && Array.isArray(oData.results)) {
                        if (topCount == oData.results.length) {
                            that.skip += parseInt(topCount);
                            that.newFilterData = that.newFilterData.concat(oData.results);
                            that.getAllLocData();
                        } else {
                            that.skip = 0;
                            that.newFilterData = that.newFilterData.concat(oData.results);
                           var alocs = [];
                         
                           // alocs = alocs.sort((a, b) => a.DEMAND_LOC.localeCompare(b.DEMAND_LOC, undefined, { numeric: true, sensitivity: 'base' }));
                            // var locationMOdel = new JSONModel();
                            // locationMOdel.setSizeLimit(alocs.length)
                            // locationMOdel.setData({
                            //     results: alocs,
                            // });

                            // if (that.oLocList) {
                            //     that.oLocList.setModel(locationMOdel);
                            // }

                            let aProds = that.removeDuplicate(that.newFilterData, 'PRODUCT_ID');
                            aProds = aProds.sort((a, b) => a.PRODUCT_ID.localeCompare(b.PRODUCT_ID, undefined, { numeric: true, sensitivity: 'base' }));
                            var productMOdel = new JSONModel();
                            productMOdel.setSizeLimit(aProds.length);
                            productMOdel.setData({
                                results: aProds,
                            });

                            if (that.oProdList) {
                                that.oProdList.setModel(productMOdel);
                            }
                        }
                    } else {
                        MessageToast.show("Error: No data found.");
                    }
                },
                error: function (error) {
                    sap.ui.core.BusyIndicator.hide();
                    MessageToast.show("Error retrieving location and product data");
                },
            })

        },
        // handleSearch: function (oEvent) {
        //     var sQuery = oEvent.getParameter("value");
        //     var oList = oEvent.getSource();
        //     var listId = oList.getId();
        //     var oTargetList = sap.ui.getCore().byId(listId);
        //     var oModelData = that.oAllData || [];


        //     var oTokenInput = (listId === "LocSlctListLP") ? that.oLoc : that.oProd;

        //     // Get current tokens
        //     var aTokens = oTokenInput.getTokens();
        //     var selectedKeys = aTokens.map(function (token) {
        //         return token.getKey();
        //     });

        //     //  Get selected items from full data
        //     var aSelectedItems = oModelData.filter(function (item) {
        //         var key = (listId === "LocSlctListLP") ? item.LOCATION_ID : item.PRODUCT_ID;
        //         return selectedKeys.includes(key);
        //     });

        //     //   search 
        //     var aFilteredData = [];
        //     if (sQuery && sQuery.length > 0) {
        //         var sLowerQuery = sQuery.toLowerCase();
        //         aFilteredData = oModelData.filter(function (item) {
        //             if (listId === "LocSlctListLP") {
        //                 return item.LOCATION_ID && item.LOCATION_ID.toLowerCase().includes(sLowerQuery);
        //             } else {
        //                 return (
        //                     (item.PRODUCT_ID && item.PRODUCT_ID.toLowerCase().includes(sLowerQuery)) ||
        //                     (item.PROD_DESC && item.PROD_DESC.toLowerCase().includes(sLowerQuery))
        //                 );
        //             }
        //         });
        //     } else {
        //         aFilteredData = oModelData;
        //     }


        //     var aCombinedData = aFilteredData.concat(aSelectedItems);

        //     // Remove duplicates
        //     var uniqueMap = {};
        //     var aUniqueData = [];
        //     aCombinedData.forEach(function (item) {
        //         var key = (listId === "LocSlctListLP") ? item.LOCATION_ID : item.PRODUCT_ID;
        //         if (key && !uniqueMap[key]) {
        //             uniqueMap[key] = true;
        //             aUniqueData.push(item);
        //         }
        //     });

        //     var oNewModel = new sap.ui.model.json.JSONModel({ results: aUniqueData });
        //     oNewModel.setSizeLimit(aUniqueData.length);
        //     oTargetList.setModel(oNewModel);


        //     var aItems = oTargetList.getItems();
        //     if (selectedKeys.length > 0 && aItems.length > 0) {
        //         aItems.forEach(function (oItem) {
        //             var key = oItem.getTitle?.();
        //             if (selectedKeys.includes(key)) {
        //                 oItem.setSelected(true);
        //             }
        //         });
        //     }


        //     //   oTokenInput.removeAllTokens(); // Clear old tokens
        //     var aExistingTokens = oTokenInput.getTokens().map(function (token) {
        //         return token.getKey();
        //     });

        //     selectedKeys.forEach(function (key) {
        //         if (!aExistingTokens.includes(key)) {
        //             oTokenInput.addToken(new sap.m.Token({ key: key, text: key }));
        //         }
        //     })
        //     // selectedKeys.forEach(function (key) {
        //     //     oTokenInput.addToken(new sap.m.Token({ key: key, text: key }));
        //     // });
        // },


        // handleSelection: function (oEvent) {
        //     var oList = oEvent.getSource();
        //     var aSelectedItems = oEvent.getParameter("selectedItems");
        //     var oMultiInput;
        //     var newToken = [];

        //     // Determine MultiInput
        //     oMultiInput = (oList.getId() === "LocSlctListLP") ? that.oLoc : that.oProd;
        //     if (!oMultiInput) return;

        //     // Init if not existing
        //     that.oAllSelectedItems = that.oAllSelectedItems || [];

        //     // Add new selections to oAllSelectedItems (avoid duplicates)
        //     aSelectedItems.forEach(function (newItem) {
        //         var exists = that.oAllSelectedItems.some(function (existingItem) {
        //             return existingItem.getTitle() === newItem.getTitle();
        //         });
        //         if (!exists) {
        //             that.oAllSelectedItems.push(newItem);
        //         }
        //     });

        //     // Remove tokens and update oAllSelectedItems based on unselected items
        //     if (that.oAllunslct && that.oAllunslct.length > 0) {
        //         var aUnselectedTitles = that.oAllunslct.map(function (item) {
        //             return item.listItem.getTitle()
        //         });

        //         // Remove tokens from MultiInput
        //         var aTokens = oMultiInput.getTokens();
        //         aTokens.forEach(function (token) {
        //             if (aUnselectedTitles.includes(token.getKey())) {
        //                 oMultiInput.removeToken(token);
        //             }
        //         });

        //         // Update oAllSelectedItems to remove unselected
        //         that.oAllSelectedItems = that.oAllSelectedItems.filter(function (item) {
        //             return !aUnselectedTitles.includes(item.getTitle());
        //         });
        //     }

        //     // Get current token keys
        //     var aExistingTokens = oMultiInput.getTokens().map(function (token) {
        //         return token.getKey(); // Assuming key = title
        //     });

        //     // Add new tokens
        //     that.oAllSelectedItems.forEach(function (oItem) {
        //         var sTitle = oItem.getTitle();
        //         if (!sTitle || sTitle.trim() === "") return;

        //         var sDesc = oItem.getCounter ? oItem.getCounter() : "";

        //         if (!aExistingTokens.includes(sTitle)) {
        //             oMultiInput.addToken(new sap.m.Token({
        //                 key: sTitle,
        //                 text: sTitle + (sDesc ? " (" + sDesc + ")" : "")
        //             }));
        //         }

        //         newToken.push({
        //             FIELD: (oList.getId() === "LocSlctListLP") ? "Location" : "Product",
        //             VALUE: sTitle
        //         });
        //     });

        //     // Clear filter after selection
        //     if (oList.getId() === "LocSlctListLP") {
        //         sap.ui.getCore().byId("LocSlctListLP").getBinding("items").filter([]);
        //         newToken = newToken.sort(that.dynamicSortMultiple("VALUE"));
        //         if (that.finaloTokens.length > 0) {
        //             that.finaloTokens = that.finaloTokens.sort(that.dynamicSortMultiple("VALUE"));
        //         }

        //         if (JSON.stringify(newToken) !== JSON.stringify(that.aCombinedData)) {
        //             that.byId("idMatList123LP").setModified(true);
        //         }
        //     } else {
        //         sap.ui.getCore().byId("prodSlctListLP").getBinding("items").filter([]);
        //         newToken = newToken.sort(that.dynamicSortMultiple("VALUE"));
        //         if (that.finaloTokens.length > 0) {
        //             that.finaloTokens = that.finaloTokens.sort(that.dynamicSortMultiple("VALUE"));
        //         }

        //         if (JSON.stringify(newToken) !== JSON.stringify(that.finaloTokens)) {
        //             that.byId("idMatList123LP").setModified(true);
        //         }
        //     }

        //     // Reset unselect list
        //     that.oAllunslct = [];
        // },


        // handleSearch: function (oEvent) {
        //     that.oLocList = sap.ui.getCore().byId("LocSlctListLP")
        //     that.oProdList = sap.ui.getCore().byId("prodSlctListLP")
        //     var sQuery =
        //         oEvent.getParameter("value") || oEvent.getParameter("newValue"),
        //         sId = oEvent.getParameter("id"),
        //         oFilters = [];
        //     // Check if search filter is to be applied
        //     sQuery = sQuery ? sQuery.trim() : "";
        //     if (sId.includes("LocSlctListLP")) {
        //         if (sQuery !== "") {
        //             oFilters.push(
        //                 new Filter({
        //                     filters: [
        //                         new Filter("LOCATION_ID", FilterOperator.Contains, sQuery),
        //                         new Filter("LOCATION_DESC", FilterOperator.Contains, sQuery)
        //                     ],
        //                     and: false,
        //                 })
        //             );
        //         }
        //         that.oLocList.getBinding("items").filter(oFilters);
        //     }

        //     // Product
        //     if (sId.includes("prodSlctListLP")) {
        //         if (sQuery !== "") {
        //             oFilters.push(
        //                 new Filter({
        //                     filters: [
        //                         new Filter("PRODUCT_ID", FilterOperator.Contains, sQuery),
        //                         new Filter("PROD_DESC", FilterOperator.Contains, sQuery)
        //                     ],
        //                     and: false,
        //                 })
        //             );
        //         }
        //         that.oProdList.getBinding("items").filter(oFilters);

        //     }



        // },

        handleSearch: function (oEvent) {
            that.oLocList = sap.ui.getCore().byId("LocSlctListLP");
            that.oProdList = sap.ui.getCore().byId("prodSlctListLP");

            var sQuery = oEvent.getParameter("value") || oEvent.getParameter("newValue");
            var sId = oEvent.getParameter("id");

            sQuery = sQuery ? sQuery.trim() : "";

            // LOCATION filter
            if (sId.includes("LocSlctListLP")) {
                var oLocFilters = []; // use a separate filter array
                if (sQuery !== "") {
                    oLocFilters.push(
                        new Filter({
                            filters: [
                                new Filter("DEMAND_LOC", FilterOperator.Contains, sQuery),
                                new Filter("DEMAND_DESC", FilterOperator.Contains, sQuery)
                            ],
                            and: false,
                        })
                    );
                }

                // clear previous filters before applying new one
                that.oLocList.getBinding("items").filter([]);
                that.oLocList.getBinding("items").filter(oLocFilters);
            }

            // PRODUCT filter
            if (sId.includes("prodSlctListLP")) {
                var oProdFilters = []; // use separate filter array
                if (sQuery !== "") {
                    oProdFilters.push(
                        new Filter({
                            filters: [
                                new Filter("PRODUCT_ID", FilterOperator.Contains, sQuery),
                                new Filter("PROD_DESC", FilterOperator.Contains, sQuery)
                            ],
                            and: false,
                        })
                    );
                }

                // clear previous filters before applying new one
                that.oProdList.getBinding("items").filter([]);
                that.oProdList.getBinding("items").filter(oProdFilters);
            }
        },


        onClear: function () {
            var that = this;
            that.byId("locInput").setValue("");
            that.byId("prodInput").setValue("");
            that.byId("MrpTypeInput").setValue("")
             that.byId("MrpgrpInput").setValue("")
            that.byId("locInput").removeAllTokens();
            that.byId("prodInput").removeAllTokens();
            that.byId("MrpTypeInput").removeAllTokens();
             that.byId("MrpgrpInput").removeAllTokens();

            this._valueHelpDialogProd.destroy();
            

            that._valueHelpDialogProd = "";

            if (!that._valueHelpDialogProd) {
                that._valueHelpDialogProd = sap.ui.xmlfragment(
                    "vcpapp.locationproduts.view.ProductDialog",
                    this
                );
                that.getView().addDependent(that._valueHelpDialogProd);
            }

            that.oProdList = that._oCore.byId(
                that._valueHelpDialogProd.getId() + "-list"
            );

            

            let aProds = that.removeDuplicate(that.data, 'PRODUCT_ID');

            var productMOdel = new JSONModel();
            productMOdel.setSizeLimit(aProds.length);
            productMOdel.setData({
                results: aProds,
            });

            if (that.oProdList) {
                that.oProdList.setModel(productMOdel);
            }



            that._valueHelpDialogLoc
                .getAggregation("_dialog")
                .getContent()[1]
                .removeSelections();
            that._valueHelpDialogProd
                .getAggregation("_dialog")
                .getContent()[1]
                .removeSelections();

            var oTable = that.byId("reviewTableLP");
            oTable.getBinding("rows").filter([]);
            var oModel = that.getView().getModel();
            if (oModel) {
                oModel.resetChanges();
            }
        },

        handleSelection: function (oEvent) {
            var sId = oEvent.getParameter("id"),
                oItem = oEvent.getParameter("selectedItems"),
                aSelectedItems,
                aODdata = [];
            var descData = [];
            if (sId.includes("LocSlctListLP")) {
                sap.ui.getCore().byId("LocSlctListLP").getBinding("items").filter([]);
                that.oProd = that.byId("locInput");
                var aSelectedProd = oEvent.getParameter("selectedContexts");
                that.oProd.removeAllTokens();
                that.aFilters;
                var oTokenProd = {}, newToken = [];

                if (aSelectedProd) {
                    aSelectedProd.forEach(oContext => {
                        that.oProd.addToken(
                            new sap.m.Token({
                                key: oContext.getObject().LOCATION_ID,
                                text: oContext.getObject().LOCATION_ID,
                                editable: false
                            })
                        )
                        oTokenProd = {
                            FIELD: "Location",
                            VALUE: oContext.getObject().LOCATION_ID
                        }
                        newToken.push(oTokenProd)
                    })
                }

                newToken = newToken.sort(that.dynamicSortMultiple("VALUE"));
                // if (that.finaloTokens.length > 0) {
                //     that.finaloTokens = that.finaloTokens.sort(that.dynamicSortMultiple("VALUE"));
                // }
                // if (JSON.stringify(newToken) !== JSON.stringify(that.finaloTokens)) {
                //     that.byId("idMatList123LP").setModified(true);
                // }

            } else if (sId.includes("prodSlctListLP")) {
                that.oProd = that.byId("prodInput");
                var aSelectedProd = oEvent.getParameter("selectedContexts");
                that.oProd.removeAllTokens();
                that.aFilters;
                var oTokenProd = {}, newToken = [];

                if (aSelectedProd) {
                    aSelectedProd.forEach(oContext => {
                        that.oProd.addToken(
                            new sap.m.Token({
                                key: oContext.getObject().PROD_DESC,
                                text: oContext.getObject().PRODUCT_ID,
                                editable: false
                            })
                        )
                        oTokenProd = {
                            FIELD: "Product",
                            VALUE: oContext.getObject().PRODUCT_ID
                        }
                        newToken.push(oTokenProd)
                    })
                }
                sap.ui.getCore().byId("prodSlctListLP").getBinding("items").filter([]);
                newToken = newToken.sort(that.dynamicSortMultiple("VALUE"));
                // if (that.finaloTokens.length > 0) {
                //     that.finaloTokens = that.finaloTokens.sort(that.dynamicSortMultiple("VALUE"));
                // }
                // if (JSON.stringify(newToken) !== JSON.stringify(that.finaloTokens)) {
                //     that.byId("idMatList123LP").setModified(true);
                // }

            }
            else if (sId.includes("MrpTypeList")) {
                that.oMrptype= that.byId("MrpTypeInput");
                var aSelectedProd = oEvent.getParameter("selectedContexts");
                that.oMrptype.removeAllTokens();
                that.aFilters;
                var oTokenProd = {}, newToken = [];

                if (aSelectedProd) {
                    aSelectedProd.forEach(oContext => {
                        that.oMrptype.addToken(
                            new sap.m.Token({
                                key: oContext.getObject().MRP_TYPE,
                                text: oContext.getObject().MRP_TYPE,
                                editable: false
                            })
                        )
                        oTokenProd = {
                            FIELD: "Mrp Type",
                            VALUE: oContext.getObject().MRP_TYPE
                        }
                        newToken.push(oTokenProd)
                    })
                }
                sap.ui.getCore().byId("MrpTypeList").getBinding("items").filter([]);
                newToken = newToken.sort(that.dynamicSortMultiple("VALUE"));
                // if (that.finaloTokens.length > 0) {
                //     that.finaloTokens = that.finaloTokens.sort(that.dynamicSortMultiple("VALUE"));
                // }
                // if (JSON.stringify(newToken) !== JSON.stringify(that.finaloTokens)) {
                //     that.byId("idMatList123LP").setModified(true);
                // }

            }
            else if (sId.includes("MrpGroupList")) {
                that.oMrpgrp = that.byId("MrpgrpInput");
                var aSelectedidMrpgrp = oEvent.getParameter("selectedContexts");
                that.oMrpgrp.removeAllTokens();
                that.aFilters;
                var oTokenProd = {}, newToken = [];

                if (aSelectedidMrpgrp) {
                    aSelectedidMrpgrp.forEach(oContext => {
                        that.oMrpgrp.addToken(
                            new sap.m.Token({
                                key: oContext.getObject().MRP_GROUP,
                                text: oContext.getObject().MRP_GROUP,
                                editable: false
                            })
                        )
                        oTokenProd = {
                            FIELD: "Mrp Group",
                            VALUE: oContext.getObject().MRP_GROUP
                        }
                        newToken.push(oTokenProd)
                    })
                }
                sap.ui.getCore().byId("MrpGroupList").getBinding("items").filter([]);
                newToken = newToken.sort(that.dynamicSortMultiple("VALUE"));
                // if (that.finaloTokens.length > 0) {
                //     that.finaloTokens = that.finaloTokens.sort(that.dynamicSortMultiple("VALUE"));
                // }
                // if (JSON.stringify(newToken) !== JSON.stringify(that.finaloTokens)) {
                //     that.byId("idMatList123LP").setModified(true);
                // }

            }
            // else if (sId.includes("prodDesc")) {
            //     this.oProdDesc = that.byId("prodDescInput");
            //     var aSelectedProd = oEvent.getParameter("selectedItems");
            //     that.oProdDesc.removeAllTokens();
            //     if (aSelectedProd && aSelectedProd.length > 0) {

            //         aSelectedProd.forEach(function (oItem) {
            //             that.oProdDesc.addToken(
            //                 new sap.m.Token({
            //                     key: oItem.getTitle(),
            //                     text: oItem.getTitle(),
            //                     editable: false
            //                 })
            //             );
            //         });
            //     }
            // }
        },

        // handleRowSelectionChange: function (oEvent) {
        //     oEvent.forEach((e) => {
        //         if (e) {

        //             if (e.mProperties.selected == true) {
        //                 that.aFilters.push(
        //                     new Filter({
        //                         filters: [
        //                             new Filter("PRODUCT_ID", FilterOperator.Contains, e.mProperties.title)
        //                         ],
        //                         and: false,
        //                     })
        //                 );
        //             } else {
        //                 that.aFilters.forEach((el) => {
        //                     if (el.aFilters[0].oValue1 == e.mProperties.title) {
        //                         var index = that.aFilters.findIndex(i => i.aFilters[0].oValue1 == e.mProperties.title)
        //                         if (index >= 0) {
        //                             that.aFilters.splice(index, 1);
        //                         }

        //                     }
        //                 })
        //             }

        //         }
        //     })

        //     // if (oEvent.getParameters("selecteditems").selected === false) {
        //     //     that.oUnSelect = [];
        //     //     that.oUnSelect = oEvent.getParameters("selecteditems")
        //     //     that.oAllunslct = that.oAllunslct.concat(that.oUnSelect)

        //     //     that.oGModel.setProperty("/unselect", that.oUnSelect);
        //     // }

        // },


        // handleSelection: function (oEvent) {
        //     var oList = oEvent.getSource();
        //     var aSelectedItems = oEvent.getParameter("selectedItems");
        //     var oMultiInput;
        //     var newToken = [];

        //     // Determine which MultiInput to update
        //     if (oList.getId() === "LocSlctListLP") {
        //         oMultiInput = that.oLoc;
        //     } else {
        //         oMultiInput = that.oProd;
        //     }

        //     if (!oMultiInput) {
        //         return;
        //     }

        //     // Initialize selected items array
        //     that.oAllSelectedItems = that.oAllSelectedItems || [];

        //     // Convert selected titles to Set
        //     var selectedTitlesSet = new Set(aSelectedItems.map(function (item) {
        //         return item.getTitle();
        //     }));

        //     // Remove unselected items from oAllSelectedItems
        //     that.oAllSelectedItems = that.oAllSelectedItems.filter(function (existingItem) {
        //         return selectedTitlesSet.has(existingItem.getTitle());
        //     });

        //     // Add newly selected items (avoid duplicates)
        //     aSelectedItems.forEach(function (newItem) {
        //         var exists = that.oAllSelectedItems.some(function (existingItem) {
        //             return existingItem.getTitle() === newItem.getTitle();
        //         });
        //         if (!exists) {
        //             that.oAllSelectedItems.push(newItem);
        //         }
        //     });

        //     // Get current token texts to avoid duplicates
        //     var aExistingTokens = oMultiInput.getTokens().map(function (token) {
        //         return token.getKey(); // Assuming key = title
        //     });

        //     if (that.oUnSelect) {
        //         var aUnselectedTitles = that.oUnSelect.listItems.map(function (item) {
        //             return item.getTitle();
        //         });

        //         aExistingTokens = aExistingTokens.filter(function (token) {
        //             return !aUnselectedTitles.includes(token);
        //         });
        //     }



        //     // Add tokens only if not already present
        //     that.oAllSelectedItems.forEach(function (oItem) {
        //         var sTitle = oItem.getTitle();
        //         if (!sTitle || sTitle.trim() === "") {
        //             return;
        //         }

        //         var sDesc = oItem.getCounter ? oItem.getCounter() : "";

        //         if (!aExistingTokens.includes(sTitle)) {
        //             oMultiInput.addToken(new sap.m.Token({
        //                 key: sTitle,
        //                 text: sTitle + (sDesc ? " (" + sDesc + ")" : "")
        //             }));
        //         }

        //         newToken.push({
        //             FIELD: (oList.getId() === "LocSlctListLP") ? "Location" : "Product",
        //             VALUE: sTitle
        //         });
        //     });

        //     // Clear search filter after selection
        //     if (oList.getId() === "LocSlctListLP") {
        //         sap.ui.getCore().byId("LocSlctListLP").getBinding("items").filter([]);
        //         newToken = newToken.sort(that.dynamicSortMultiple("VALUE"));
        //         if (that.finaloTokens.length > 0) {
        //             that.finaloTokens = that.finaloTokens.sort(that.dynamicSortMultiple("VALUE"));
        //         }

        //         if (JSON.stringify(newToken) !== JSON.stringify(that.aCombinedData)) {
        //             that.byId("idMatList123LP").setModified(true);
        //         }
        //     } else {
        //         sap.ui.getCore().byId("prodSlctListLP").getBinding("items").filter([]);
        //         newToken = newToken.sort(that.dynamicSortMultiple("VALUE"));
        //         if (that.finaloTokens.length > 0) {
        //             that.finaloTokens = that.finaloTokens.sort(that.dynamicSortMultiple("VALUE"));
        //         }

        //         if (JSON.stringify(newToken) !== JSON.stringify(that.finaloTokens)) {
        //             that.byId("idMatList123LP").setModified(true);
        //         }
        //     }
        // },





        handleClose: function (oEvent) {
            var sId = oEvent.getParameter("id");

            // Prod Dialog
            if (sId.includes("prodSlctListLP")) {
                that._oCore
                    .byId(that._valueHelpDialogProd.getId() + "-searchField")
                    .setValue("");
                if (that.oProdList.getBinding("items")) {
                    that.oProdList.getBinding("items").filter([]);
                }
                // Component Dialog
            }
        },

        handleValueHelp: function (oEvent) {
            that.oAllunslct = [];
            var sId = oEvent.getSource().getId();

            //  Location dialog
            if (sId.includes("locInput")) {
                // Clear previous selections
                if (that.oLocList) {
                    // let alocs = that.removeDuplicate(that.newFilterData, 'DEMAND_LOC');
                    // alocs = alocs.sort((a, b) => a.DEMAND_LOC.localeCompare(b.DEMAND_LOC, undefined, { numeric: true, sensitivity: 'base' }));
                    // var locationMOdel = new JSONModel();
                    // locationMOdel.setData({
                    //     results: alocs,
                    // });

                    // if (that.oLocList) {
                    //     that.oLocList.setModel(locationMOdel);
                    // }


                    // Set selections based on current tokens
                    var aTokens = that.oLoc.getTokens();
                    var aItems = that.oLocList.getItems();

                    if (aTokens.length > 0 && aItems.length > 0) {
                        aTokens.forEach(function (oToken) {
                            var sKey = oToken.getText();

                            aItems.forEach(function (oItem) {
                                if (oItem.getTitle() === sKey) {
                                    oItem.setSelected(true)
                                }
                            });
                        });
                    }

                    that._valueHelpDialogLoc.open();
                }
            }

            // Product dialog
            else if (sId.includes("prodInput")) {
                // //
                // // that.oProdList.removeSelections();
                // let aProds = that.removeDuplicate(that.newFilterData, 'PRODUCT_ID');
                // aProds = aProds.sort((a, b) => a.PRODUCT_ID.localeCompare(b.DEMAND_LOC, undefined, { numeric: true, sensitivity: 'base' }));
                // var productMOdel = new JSONModel();
                // productMOdel.setData({
                //     results: aProds,
                // });

                // if (that.oProdList) {
                //     that.oProdList.setModel(productMOdel);
                // }
                var locTokens = that.oLoc.getTokens();
                if (locTokens.length > 0) {
                    var singleToken = locTokens.map(token => token.getText())
                    var filtered = that.data.filter(item => singleToken.includes(item.LOCATION_ID));
                    filtered = that.removeDuplicate(filtered, 'PRODUCT_ID');
                    var productMOdel = new JSONModel();
                    productMOdel.setData({
                        results: filtered,
                    });
                    that.oProdList.setModel(productMOdel);
                }
                let aDat = sap.ui.getCore().byId("prodSlctListLP").getBinding("items").getContexts();
                let allData = [];
                aDat.forEach(function (context) {
                    allData.push(context.getObject());
                });
                let aTokens = this.getView().byId("prodInput").getTokens();
                let prodItems = sap.ui.getCore().byId("prodSlctListLP").getItems();
                if (aTokens.length > 0 && prodItems.length > 0) {
                    aTokens.forEach(el => {
                        let iIndex = Array.from(prodItems).findIndex(f => f.getTitle() == el.mProperties.text)
                        if (iIndex != -1) {
                            that.oProdList.getItems()[iIndex].setSelected(true);
                        }
                    })
                }
                that._valueHelpDialogProd.open();


                // if (that.oProdList) {
                //     // that.oProdList.removeSelections(true);
                //     let aProds = that.removeDuplicate(that.data, 'PRODUCT_ID');

                //     var productMOdel = new JSONModel();
                //     productMOdel.setData({
                //         results: aProds,
                //     });

                //     if (that.oProdList) {
                //         that.oProdList.setModel(productMOdel);
                //     }

                //     // Set selections based on current tokens
                //     var aTokens = that.oProd.getTokens();
                //     var aItems = that.oProdList.getItems();

                //     if (aTokens.length > 0 && aItems.length > 0) {
                //         aTokens.forEach(function (oToken) {
                //             var sKey = oToken.getKey();

                //             aItems.forEach(function (oItem) {
                //                 if (oItem.getTitle() === sKey) {
                //                     oItem.setSelected(true)
                //                 }
                //             });
                //         });
                //     }

                //     that._valueHelpDialogProd.open();
                // }
            }
                        else if(sId.includes("MrpTypeInput"))
            {
                if (that.oMrpTypeList) {
                    var aTokens = that.oMrpType.getTokens();
                    var aItems = that.oMrpTypeList.getItems();

                    if (aItems.length > 0 && aTokens.length == 0 ) {
                        aItems.forEach(function (oItem) {
                            oItem.setSelected(false)
                        });
                    }

                    if (aTokens.length > 0 && aItems.length > 0) {
                        aTokens.forEach(function (oToken) {
                            var sKey = oToken.getText();

                            aItems.forEach(function (oItem) {
                                if (oItem.getTitle() === sKey) {
                                    oItem.setSelected(true)
                                }
                            });
                        });
                    }

                    that._valueHelpDialogMrpType.open();
                }
            }
             else if(sId.includes("MrpgrpInput"))
            {
                if (that.oMrpGroup) {
                    var aTokens = that.oMrpGrp.getTokens();
                    var aItems = that.oMrpGroup.getItems();

                    if (aItems.length > 0 && aTokens.length == 0 ) {
                        aItems.forEach(function (oItem) {
                            oItem.setSelected(false)
                        });
                    }

                    if (aTokens.length > 0 && aItems.length > 0) {
                        aTokens.forEach(function (oToken) {
                            var sKey = oToken.getText();

                            aItems.forEach(function (oItem) {
                                if (oItem.getTitle() === sKey) {
                                    oItem.setSelected(true)
                                }
                            });
                        });
                    }

                    that._valueHelpDialogMrpGroup.open();
                }
            }

        },

        onGo: function () {
            var aLocTokens = that.byId("locInput").getTokens();
            var aProdTokens = that.byId("prodInput").getTokens();
            var aMrpToken  = that.byId("MrpTypeInput").getTokens();
            var aMrpgrpToken  = that.byId("MrpgrpInput").getTokens();
            var oBinding = that.oTable.getBinding("rows");
            var aFilters = [];

            // Build location filters
            if (aLocTokens.length > 0) {
                var aLocFilters = aLocTokens.map(function (oToken) {
                    return new Filter("LOCATION_ID", FilterOperator.EQ, oToken.getText());
                });
                aFilters.push(new Filter({ filters: aLocFilters, and: false }));
            }

            // Build product filters
            if (aProdTokens.length > 0) {
                var aProdFilters = aProdTokens.map(function (oToken) {
                    return new Filter("PRODUCT_ID", FilterOperator.EQ, oToken.getText());
                });
                aFilters.push(new Filter({ filters: aProdFilters, and: false }));
            }

               if (aMrpToken.length > 0) {
                var aProdFilters = aMrpToken.map(function (oToken) {
                    return new Filter("MRP_TYPE", FilterOperator.EQ, oToken.getText());
                });
                aFilters.push(new Filter({ filters: aProdFilters, and: false }));
            }

               if (aMrpgrpToken.length > 0) {
                var aProdFilters = aMrpgrpToken.map(function (oToken) {
                    return new Filter("MRP_GROUP", FilterOperator.EQ, oToken.getText());
                });
                aFilters.push(new Filter({ filters: aProdFilters, and: false }));
            }

            var oFinalFilter = (aFilters.length > 0)
                ? new Filter({ filters: aFilters, and: true })
                : [];

            oBinding.filter(oFinalFilter);
        },
        onReset: function () {
            // Clear input tokens
            let aLocTokens = that.byId("locInput").getTokens();
            let aProdTokens = that.byId("prodInput").getTokens();
             var aMrpToken  = that.byId("MrpTypeInput").getTokens();
            var aMrpgrpToken  = that.byId("MrpgrpInput").getTokens();
            if (aLocTokensc) {
                aLocTokens.removeAllTokens();
            }

            if (aProdTokens) {
                aProdTokens.removeAllTokens();
            }

             if (aMrpToken) {
                aMrpToken.removeAllTokens();
            }

             if (aMrpgrpToken) {
                aMrpgrpToken.removeAllTokens();
            }

            // Reset table filter
            var oBinding = that.oTable.getBinding("rows");

            if (oBinding) {
                oBinding.filter([]);
            }
        },

        onItemPress: function (oEvent) {
            var oItem = oEvent.getSource();
            var oContext = oItem.getBindingContext();
            var oData = oContext.getObject();
            // var oGModel = this.getOwnerComponent().getModel("oGModel");
            // var aData = oGModel.getProperty("/locationProductData");

            // Navigate to detail page
            if (oData.LOTSIZE_KEY == "") {
                oData.LOTSIZE_KEY = "NA"
            }
            var oRouter = this.getOwnerComponent().getRouter();
            oRouter.navTo("Details", {
                location: oData.LOCATION_ID,
                product: oData.PRODUCT_ID,
                locationDesc: oData.LOCATION_DESC,
                prodDesc: oData.PROD_DESC,
                lotsizekey: oData.LOTSIZE_KEY,
                lotsize: oData.LOT_SIZE,
                procurement: oData.PROCUREMENT_TYPE,
                planning: oData.PLANNING_STRATEGY
            });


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

            var oFilterAppName3 = new sap.ui.model.Filter("APPLICATION_NAME", sap.ui.model.FilterOperator.EQ, 'DefaultMulti');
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

            this.getView().getModel("BModel").read("/getVariantHeader", {
                filters: [oFinalFilter],
                success: function (oData) {
                    that.oGModel.setProperty("/headerDetails", oData.results)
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
                        that.viewDetails = new JSONModel();
                        that.viewDetails.setData({
                            items12: uniqueName
                        });
                        that.varianNames = uniqueName;
                        that.byId("idMatList123LP").setModel(that.viewDetails);
                        that.UniqueDefKey = uniqueName[0].VARIANTID;
                        that.byId("idMatList123LP").setDefaultKey(uniqueName[0].VARIANTID);
                        that.byId("idMatList123LP").setSelectedKey(uniqueName[0].VARIANTID);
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
                                that.byId("idMatList123LP").setDefaultKey((oData.results[i].VARIANTID));
                                that.byId("idMatList123LP").setSelectedKey((oData.results[i].VARIANTID))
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
                        aData = aData.filter(id => id.VARIANTNAME != "defaultMulti" && id.APPLICATION_NAME !== "DefaultMulti")
                        uniqueName = that.removeDuplicate(aData, "VARIANTNAME");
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
                        that.variantModel = new JSONModel();
                        that.variantModel.setData({
                            items12: uniqueName
                        });
                        that.varianNames = uniqueName;
                        that.oGModel.setProperty("/defaultDetails", defaultDetails);
                        that.byId("idMatList123LP").setModel(that.variantModel);
                        if (that.oGModel.getProperty("/newVaraintFlag") === "X") {
                            var newVariant = that.oGModel.getProperty("/newVariant");
                            that.handleSelectPress(newVariant[0].VARIANTNAME);
                            if (newVariant[0].DEFAULT === "Y") {
                                that.UniqueDefKey = newVariant[0].VARIANTID;
                                that.byId("idMatList123LP").setDefaultKey((newVariant[0].VARIANTID));
                            }
                            that.byId("idMatList123LP").setSelectedKey((newVariant[0].VARIANTID))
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
                        that.viewDetails = new JSONModel();
                        that.viewDetails.setData({
                            items12: uniqueName
                        });
                        that.varianNames = uniqueName;
                        that.byId("idMatList123LP").setModel(that.viewDetails);
                        var Default = "Standard";
                        if (that.oGModel.getProperty("/newVaraintFlag") === "X") {
                            var newVariant = that.oGModel.getProperty("/newVariant");
                            that.handleSelectPress(newVariant[0].VARIANTNAME);
                            if (newVariant[0].DEFAULT === "Y") {
                                that.UniqueDefKey = newVariant[0].VARIANTID;
                                that.byId("idMatList123LP").setDefaultKey((newVariant[0].VARIANTID));
                            }
                            that.byId("idMatList123LP").setSelectedKey((newVariant[0].VARIANTID))
                            that.oGModel.setProperty("/newVaraintFlag", "");
                        } else {
                            that.UniqueDefKey = uniqueName[0].VARIANTID;
                            that.byId("idMatList123LP").setDefaultKey((uniqueName[0].VARIANTID));
                            that.byId("idMatList123LP").setSelectedKey((uniqueName[0].VARIANTID));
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
            var oLoc = [], oLocType = [], oTokens = {}, custToken = [];
            that.locProdFilters = [];
            that.finaloTokens = [];
            var oTableItems = that.oGModel.getProperty("/variantDetails");
            that.byId("idMatList123LP").setModified(false);
            var appName = this.getOwnerComponent().getManifestEntry("/sap.app/id");

            that.oGModel.setProperty("/setLocation", []);
            that.oGModel.setProperty("/setProduct", []);
            that.oGModel.setProperty("/defaultLocation", []);
            that.oGModel.setProperty("/defaultProduct", []);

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
                        if (oTableItems[i].FIELD == "Demand Location") {
                            var oCustTemplate = new sap.m.Token({
                                key: oTableItems[i].FIELD_CENTER,
                                text: oTableItems[i].VALUE
                            });
                            oLoc.push(oCustTemplate);
                            oCustTemplate = {};
                            oTokens = {
                                FIELD: oTableItems[i].FIELD,
                                VALUE: oTableItems[i].FIELD_CENTER
                            }
                            that.finaloTokens.push(oTokens);
                            that.oGModel.setProperty("/defaultLocation", oLoc);

                        }
                        else if (oTableItems[i].FIELD == "Partial Product") {
                            var oCustTemplate = new sap.m.Token({
                                key: oTableItems[i].FIELD_CENTER,
                                text: oTableItems[i].VALUE
                            });
                            oLocType.push(oCustTemplate);
                            oCustTemplate = {};
                            oTokens = {
                                FIELD: oTableItems[i].FIELD,
                                VALUE: oTableItems[i].FIELD_CENTER
                            }
                            that.finaloTokens.push(oTokens);
                            that.oGModel.setProperty("/defaultProduct", oLocType);

                        }


                    }
                }

                that.oLoc.removeAllTokens();
                that.oProd.removeAllTokens();
                this._valueHelpDialogLoc
                    .getAggregation("_dialog")
                    .getContent()[1]
                    .removeSelections();
                this._valueHelpDialogProd
                    .getAggregation("_dialog")
                    .getContent()[1]
                    .removeSelections();



                if (oLoc.length > 0) {
                    oLoc.forEach(item => {
                        that.oLoc.addToken(new sap.m.Token({
                            key: item.getKey(),
                            text: item.getText(),
                            editable: false
                        })
                        )
                    })
                    that.oGModel.setProperty("/setLocation", oLoc);

                }
                if (oLocType.length > 0) {
                    oLocType.forEach(item => {
                        that.oProd.addToken(new sap.m.Token({
                            key: item.getKey(),
                            text: item.getText(),
                            editable: false
                        })
                        )
                    })
                    that.oGModel.setProperty("/setProduct", oLocType);

                }
                sap.ui.core.BusyIndicator.hide();
            }
            else {
                // sap.ui.core.BusyIndicator.hide();
                // let headerDetails = that.oGModel.getProperty("/headerDetails").filter(id => id.APPLICATION_NAME == "DefaultMulti" && id.VARIANTNAME == "defaultMulti");
                // if (!that.oGModel.getProperty("/fieldDetails")) {
                //     sap.ui.core.BusyIndicator.hide();
                //     return
                // }
                // if (headerDetails.length) {

                //     var oTableItems = that.oGModel.getProperty("/fieldDetails").filter(id => id.VARIANTID == headerDetails[0].VARIANTID);
                //     for (var i = 0; i < oTableItems.length; i++) {
                //         // if (that.selectedApp === oTableItems[i].VARIANTNAME && oTableItems[i].APPLICATION_NAME === appName) {
                //         if (oTableItems[i].FIELD == "Demand Location") {
                //             var oCustTemplate = new sap.m.Token({
                //                 key: oTableItems[i].FIELD_CENTER,
                //                 text: oTableItems[i].VALUE
                //             });
                //             oLoc.push(oCustTemplate);
                //             oCustTemplate = {};
                //             oTokens = {
                //                 FIELD: oTableItems[i].FIELD,
                //                 VALUE: oTableItems[i].FIELD_CENTER
                //             }
                //             that.finaloTokens.push(oTokens);
                //             that.oGModel.setProperty("/defaultLocation", oLoc);

                //         }
                //         else if (oTableItems[i].FIELD == "Partial Product") {
                //             var oCustTemplate = new sap.m.Token({
                //                 key: oTableItems[i].FIELD_CENTER,
                //                 text: oTableItems[i].VALUE
                //             });
                //             oLocType.push(oCustTemplate);
                //             oCustTemplate = {};
                //             oTokens = {
                //                 FIELD: oTableItems[i].FIELD,
                //                 VALUE: oTableItems[i].FIELD_CENTER
                //             }
                //             that.finaloTokens.push(oTokens);
                //             that.oGModel.setProperty("/defaultProduct", oLocType);

                //         }
                //     }
                //     that.oLoc.removeAllTokens();
                //     that.oProd.removeAllTokens();
                //     this._valueHelpDialogLoc
                //         .getAggregation("_dialog")
                //         .getContent()[1]
                //         .removeSelections();
                //     this._valueHelpDialogProd
                //         .getAggregation("_dialog")
                //         .getContent()[1]
                //         .removeSelections();



                //     if (oLoc.length > 0) {
                //         oLoc.forEach(item => {
                //             that.oLoc.addToken(new sap.m.Token({
                //                 key: item.getKey(),
                //                 text: item.getText(),
                //                 editable: false
                //             })
                //             )
                //         })
                //         that.oGModel.setProperty("/setLocation", oLoc);

                //     }
                //     if (oLocType.length > 0) {
                //         oLocType.forEach(item => {
                //             that.oProd.addToken(new sap.m.Token({
                //                 key: item.getKey(),
                //                 text: item.getText(),
                //                 editable: false
                //             })
                //             )
                //         })
                //         that.oGModel.setProperty("/setProduct", oLocType);

                //     }
                //     sap.ui.core.BusyIndicator.hide();




                // }
                // else {
                sap.ui.core.BusyIndicator.hide();
                that.byId("locInput").removeAllTokens();
                that.byId("prodInput").removeAllTokens();
                // }



            }
        },

        onCreate: function (oEvent) {
            // sap.ui.core.BusyIndicator.show();
            var array = [];
            var details = {};
            if (that.oLoc.getTokens().length > 0) {
                var sLocation = that.byId("locInput").getTokens();
            }
            else {
                var sLocation = "";
            }
            var Field1 = that.byId("idLocLP").getName();
            if (that.oProd.getTokens().length > 0) {
                var sProd = that.byId("prodInput").getTokens();
            }
            else {
                var sProd = ""
            }
            var Field2 = that.byId("idProdLP").getName();
            var varName = oEvent.getParameters().name;
            var sDefault = oEvent.getParameters().def;
            var appName = this.getOwnerComponent().getManifestEntry("/sap.app/id");
            if (!sLocation && !sProduct.length === 0) {
                sap.ui.core.BusyIndicator.hide();
                return MessageToast.show("No values selected in filters Demand Location & Partial Product")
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
                if (sLocation) {
                    for (var s = 0; s < sLocation.length; s++) {
                        details = {
                            Field: Field1,
                            FieldCenter: sLocation[s].getKey(),
                            Value: sLocation[s].getText(),
                            Default: defaultChecked
                        }
                        array.push(details);
                    }
                }
                if (sProd) {
                    for (var s = 0; s < sProd.length; s++) {
                        details = {
                            Field: Field2,
                            FieldCenter: sProd[s].getKey(),
                            Value: sProd[s].getText(),
                            Default: defaultChecked
                        }
                        array.push(details);
                    }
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
                        that.byId("idMatList123LP").setModified(false);
                        that.onAfterRendering();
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
                that.byId("idMatList123LP").setModel(that.viewDetails);
                that.byId("idMatList123LP").setDefaultKey(that.UniqueDefKey);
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
            } else {
                that.onAfterRendering();
            }
            sap.ui.core.BusyIndicator.hide();
        },

        dynamicSortMultiple: function () {
            let props = arguments;
            const that = this;
            return function (obj1, obj2) {
                var i = 0,
                    result = 0,
                    numberOfProperties = props.length;
                while (result === 0 && i < numberOfProperties) {
                    result = that.dynamicSort(props[i])(obj1, obj2);
                    i++;
                }
                return result;
            };
        },

        dynamicSort: function (property) {
            var sortOrder = 1;
            if (property[0] === "-") {
                sortOrder = -1;
                property = property.substr(1);
            }
            return function (a, b) {
                var result =
                    a[property] < b[property] ? -1 : a[property] > b[property] ? 1 : 0;
                return result * sortOrder;
            };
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
                    // that.onAfterRendering();
                },
                error: function (error) {
                    sap.ui.core.BusyIndicator.hide();
                    MessageToast.show("Failed to delete variant");
                },
            });
        },
        onSearch: function (oEvent) {
            var sQuery = oEvent.getParameter("newValue").toLowerCase();
            var oTable = this.byId("reviewTableLP");
            var oBinding = oTable.getBinding("rows");
            var aFilters = [];
            if (sQuery && sQuery.length > 0) {
                aFilters.push(
                    new Filter({
                        filters: [
                            new Filter("LOCATION_ID", FilterOperator.Contains, sQuery),
                            new Filter("PRODUCT_ID", FilterOperator.Contains, sQuery),
                            new Filter("LOTSIZE_KEY", FilterOperator.Contains, sQuery)
                        ],
                        and: false
                    })
                );
            }

            oBinding.filter(aFilters);


        },
        onSettings: function () {
            if (!this._oDialog) {

                this._oDialog = sap.ui.xmlfragment(
                    "idSettingsFrag1",
                    "vcpapp.locationproduts.view.setting",
                    this
                );
                if (!this.getView().getModel("settingsModel")) {
                    var oSettingsModel = new sap.ui.model.json.JSONModel({
                        items: [
                            { name: "Location", key: "LOCATION_ID", select: true },
                            { name: "Location Description", key: "LOCATION_DESC", select: true },
                            { name: "Product", key: "PRODUCT_ID", select: true },
                            { name: "Product Decription", key: "PROD_DESC", select: true },
                            { name: "MRP Group", key: "MRP_GROUP", select: true },
                            { name: "MRP Type", key: "MRP_TYPE", select: true },
                            { name: "Lot Size Key", key: "LOTSIZE_KEY", select: false },
                            { name: "Lot Size", key: "LOT_SIZE", select: false },
                            { name: "Procurement Type", key: "PROCUREMENT_TYPE", select: false },
                            { name: "Planning Strategy", key: "PLANNING_STRATEGY", select: false }
                        ],
                        sortItems: [
                            { name: "Location", key: "LOCATION_ID" },
                            { name: "Product", key: "PRODUCT_ID" },
                            { name: "Location Description", key: "LOCATION_DESC" },
                            { name: "Product Decription", key: "PROD_DESC" },
                            { name: "Lot Size Key", key: "LOTSIZE_KEY" },
                            { name: "Lot Size", key: "LOT_SIZE" },
                            { name: "MRP Group", key: "MRP_GROUP" },
                            { name: "MRP Type", key: "MRP_TYPE" },
                            { name: "Procurement Type", key: "PROCUREMENT_TYPE" },
                            { name: "Planning Strategy", key: "PLANNING_STRATEGY" }
                        ]
                    });
                    this.getView().setModel(oSettingsModel, "settingsModel");
                }

                // Add the fragment as dependent to the view
                this.getView().addDependent(this._oDialog);

                // Bind the model to the dialog
                this._oDialog.bindElement({
                    path: "/",
                    model: "settingsModel"
                });
            }

            this._oDialog.open();
        },

        onOk: function () {
            var oTable = this.byId("reviewTableLP");
            var oSettingsModel = this.getView().getModel("settingsModel");
            var aColumns = oSettingsModel.getProperty("/items");
            aColumns.forEach(function (oColumn, index) {
                var oTableColumn = oTable.getColumns()[index];
                if (oTableColumn) {
                    oTableColumn.setVisible(oColumn.select);
                }
            });

            // Get sort settings and apply sort
            var oSortField = sap.ui.core.Fragment.byId("idSettingsFrag1", "sortField");
            var oSortOrder = sap.ui.core.Fragment.byId("idSettingsFrag1", "sortOrder");

            if (oSortField) {
                var sSortField = oSortField.getSelectedKey();
                var bDescending = oSortOrder.getSelectedIndex() === 1;
                this.onSort(sSortField, bDescending);
            }

            this._oDialog.close();
        },
        onMenuAction: function (oEvent) {
            var oItem = oEvent.getParameter("item"),
                sItemPath = "";

            while (oItem instanceof MenuItem) {
                sItemPath = oItem.getText() + " > " + sItemPath;
                oItem = oItem.getParent();
            }

            sItemPath = sItemPath.substring(0, sItemPath.lastIndexOf(" > "));
            if (sItemPath == "Export") {
                that.onDownload();
            }

            if (sItemPath == "Export As") {
                sap.ui.getCore().byId("idInput1LP").setValue() == "";
                that.exportDialog.open();
            }
        },
        onDownload: function () {
            var sFileName = sap.ui.getCore().byId("idInput1LP").getValue() || "Location Products";
            var oTable = this.byId("reviewTableLP");
            var oBinding = oTable.getBinding("items");

            var oData = [];
            var oModel = oBinding.getModel();
            var sPath = oBinding.getPath();
            if (sPath === "/") {
                oData = oModel.getData();
            } else {

                oData = oModel.getProperty(sPath);
            }
            oData = oData.map(item => {
                var cleanItem = {};
                Object.keys(item).forEach(key => {
                    if (key !== "__metadata") {
                        cleanItem[key] = item[key];
                    }
                });
                return cleanItem;
            });
            var aCols = Object.keys(oData[0] || {}).map(key => ({
                property: key
            }));
            var oSettings = {
                workbook: {
                    columns: aCols
                },
                dataSource: oData,
                fileName: sFileName,
                worker: true
            };
            var oSheet = new sap.ui.export.Spreadsheet(oSettings);
            oSheet.build()
                .finally(function () {
                    oSheet.destroy();
                })
                .then(function () {
                    sap.m.MessageToast.show("File Downloaded Successfully");
                })
                .catch(function (error) {
                    sap.m.MessageToast.show("Error downloading file: " + error.message);
                    console.error("Download error:", error);
                });
        },
        onFragExport: function () {

            that.onDownload();
        },
        onCancel: function () {
            if (that.settingDialog) {
                that.settingDialog.close();
            }
            if (that.exportDialog) {
                sap.ui.getCore().byId("idInput1LP").setValue() == "";
                that.exportDialog.close();
            }
        },
        onReviewsLoaded: function () {
            var oTable = that.byId("reviewTableLP");
            var iTotalItems = oTable.getBinding("rows").getLength();
            var oViewModel = this.getView().getModel("viewModel");
            if (!oViewModel) {
                oViewModel = new sap.ui.model.json.JSONModel({
                    tableCount: "(" + 0 + ")",
                    totalCount: "(" + 0 + ")"
                });
                this.getView().setModel(oViewModel, "viewModel");
            }
            oViewModel.setProperty("/tableCount", "(" + iTotalItems + ")");
        },
        onCancel: function () {
            var that = this;
            if (this._oDialog) {
                this._oDialog.close();
            }
            if (this.exportDialog) {
                var oInput = sap.ui.getCore().byId("idInput1LP");
                if (oInput) {
                    oInput.setValue("");
                }
                this.exportDialog.close();
            }
        },

        onSort: function (sField, bDescending) {
            var oTable = this.byId("reviewTableLP");
            var oModel = oTable.getModel();
            var aData = oModel.getProperty("/results").slice();

            aData.sort(function (a, b) {
                var x = a[sField];
                var y = b[sField];
                if (sField === "VALID_FROM" || sField === "VALID_TO") {
                    x = new Date(x);
                    y = new Date(y);
                }

                if (bDescending) {
                    return x < y ? 1 : -1;
                } else {
                    return x > y ? 1 : -1;
                }
            });
            oModel.setProperty("/results", aData);
        },

        saveDefaultVariant: function () {
            var array = [];
            var details = {};
            if (that.oLoc.getTokens().length > 0) {
                var sLocation = that.byId("locInput").getTokens();
            }
            else {
                var sLocation = "";
            }
            var Field1 = that.byId("idLocLP").getName();
            if (that.oProd.getTokens().length > 0) {
                var sProd = that.byId("prodInput").getTokens();
            }
            else {
                var sProd = ""
            }
            var Field2 = that.byId("idProdLP").getName();
            if (!sLocation && !sProd.length === 0) {
                sap.ui.core.BusyIndicator.hide();
                return;
            }
            if (sLocation) {
                for (var s = 0; s < sLocation.length; s++) {
                    details = {
                        Field: Field1,
                        FieldCenter: sLocation[s].getKey(),
                        Value: sLocation[s].getText()
                    }
                    array.push(details);
                }
            }
            if (sProd) {
                for (var s = 0; s < sProd.length; s++) {
                    details = {
                        Field: Field2,
                        FieldCenter: sProd[s].getKey(),
                        Value: sProd[s].getText()
                    }
                    array.push(details);
                }
            }
            for (var j = 0; j < array.length; j++) {
                array[j].IDNAME = "defaultMulti";
                array[j].App_Name = "DefaultMulti";
                array[j].SCOPE = "Global";
            }
            this.getOwnerComponent().getModel("BModel").callFunction("/createVariant", {
                method: "GET",
                urlParameters: {
                    Flag: "N",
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
                oStorage.put("nodeId", 58);
                //Generate a  URL for the second application
                var url = window.location.href.split('#')[0] + hash;
                //Navigate to second app
                sap.m.URLHelper.redirect(url, true);
            }
        },


    })
});