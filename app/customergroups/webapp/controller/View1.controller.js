sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/m/MenuItem",
    "sap/ui/export/library",
    "sap/ui/export/Spreadsheet",
    "../model/formatter"

], (Controller, JSONModel, MessageToast, Filter, FilterOperator, MenuItem, exportLibrary, Spreadsheet, formatter) => {
    "use strict";
    var that;

    return Controller.extend("vcpapp.customergroups.controller.View1", {
        formatter: formatter,
        onInit() {
            that = this;

            that.oDataModel = that.getOwnerComponent().getModel();
            that.table = that.byId("idTableCG");

            var jQueryScript = document.createElement('script');

            jQueryScript.setAttribute('src', 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.10.0/xlsx.js');

            document.head.appendChild(jQueryScript);


            var jQueryScript = document.createElement('script');

            jQueryScript.setAttribute('src', 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.10.0/jszip.js');

            document.head.appendChild(jQueryScript);

            if (!this.settingsDialog) {
                this.settingsDialog = sap.ui.xmlfragment("vcpapp.customergroups.fragments.settings", this);
            }

            if (!this.valueHelpDialog) {
                this.valueHelpDialog = sap.ui.xmlfragment("vcpapp.customergroups.fragments.valueHelp", this);
            }

            if (!this.exportDialog) {
                this.exportDialog = sap.ui.xmlfragment("vcpapp.customergroups.fragments.exportFrag", this);
            }
            that.callService();
              this.calculateDynamicRowCount();
            window.addEventListener("resize", this.calculateDynamicRowCount.bind(this));
        },
           calculateDynamicRowCount: function () {
            const oTable = this.getView().byId("idTableCG");
 
            if (!oTable) return;
            const HEADER_HEIGHT = 280;
            const ROW_HEIGHT = 38;
 
            const screenHeight = window.innerHeight;
            const availableHeight = screenHeight - HEADER_HEIGHT;
 
            const rowCount = Math.floor(availableHeight / ROW_HEIGHT);
 
            oTable.setVisibleRowCount(rowCount);
        },
        onCancel: function () {
            if (that.settingsDialog) {
                that.settingsDialog.close();
            }
            if (that.exportDialog) {
                sap.ui.getCore().byId("idInputCG").setValue() == "";
                that.exportDialog.close();
            }
        },

        callService: function () {
            that.getOwnerComponent().getModel("BModel").read("/getCustgroup", {
                success: function (aData) {

                    that.aCustGroups = aData.results;

                    // that.byId("idTitleCG").setText(`Customer Groups (` + that.aCustGroups.length + `)`)
                    var oModel = new JSONModel();
                    oModel.setData({
                        getCustgroup: that.aCustGroups
                    })
                    that.byId("idTableCG").setModel(oModel)


                },
                error: function () { }
            })

        },
        onAfterRendering() {

            that.oLoc = that.byId("idMultiInputCG");

            that.oGModel = that.getOwnerComponent().getModel("oGModel");
            // that.getVariantData();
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
            return vUser;
        },
        removeDuplicate: function (array, key) {
            var check = new Set();
            return array.filter(obj => !check.has(obj[key]) && check.add(obj[key]));
        },
        //Variant Code starts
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
                        that.viewDetails = new JSONModel();
                        that.viewDetails.setData({
                            items12: uniqueName
                        });
                        that.varianNames = uniqueName;
                        that.byId("idMatListCG").setModel(that.viewDetails);
                        that.UniqueDefKey = uniqueName[0].VARIANTID;
                        that.byId("idMatListCG").setDefaultKey(uniqueName[0].VARIANTID);
                        that.byId("idMatListCG").setSelectedKey(uniqueName[0].VARIANTID);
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
                                that.byId("idMatListCG").setDefaultKey((oData.results[i].VARIANTID));
                                that.byId("idMatListCG").setSelectedKey((oData.results[i].VARIANTID))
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
                        aData = aData.filter(id => id.VARIANTNAME !== "defaultMulti" && id.APPLICATION_NAME !== "DefaultMulti")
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
                        that.byId("idMatListCG").setModel(that.variantModel);
                        if (that.oGModel.getProperty("/newVaraintFlag") === "X") {
                            var newVariant = that.oGModel.getProperty("/newVariant");
                            that.handleSelectPress(newVariant[0].VARIANTNAME);
                            if (newVariant[0].DEFAULT === "Y") {
                                that.UniqueDefKey = newVariant[0].VARIANTID;
                                that.byId("idMatListCG").setDefaultKey((newVariant[0].VARIANTID));
                            }
                            that.byId("idMatListCG").setSelectedKey((newVariant[0].VARIANTID))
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
                        that.byId("idMatListCG").setModel(that.viewDetails);
                        var Default = "Standard";
                        if (that.oGModel.getProperty("/newVaraintFlag") === "X") {
                            var newVariant = that.oGModel.getProperty("/newVariant");
                            that.handleSelectPress(newVariant[0].VARIANTNAME);
                            if (newVariant[0].DEFAULT === "Y") {
                                that.UniqueDefKey = newVariant[0].VARIANTID;
                                that.byId("idMatListCG").setDefaultKey((newVariant[0].VARIANTID));
                            }
                            that.byId("idMatListCG").setSelectedKey((newVariant[0].VARIANTID))
                            that.oGModel.setProperty("/newVaraintFlag", "");
                        } else {
                            that.UniqueDefKey = uniqueName[0].VARIANTID;
                            that.byId("idMatListCG").setDefaultKey((uniqueName[0].VARIANTID));
                            that.byId("idMatListCG").setSelectedKey((uniqueName[0].VARIANTID));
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
            that.byId("idMatListCG").setModified(false);
            var appName = this.getOwnerComponent().getManifestEntry("/sap.app/id");

            that.oGModel.setProperty("/setCust", []);

            that.oGModel.setProperty("/defaultCust", []);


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
                        if (oTableItems[i].FIELD.includes("Customer")) {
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
                            that.oGModel.setProperty("/defaultCust", oLoc);

                        }



                    }
                }

                that.oLoc.removeAllTokens();
                this.valueHelpDialog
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
                    that.oGModel.setProperty("/setCust", oLoc);

                }
                sap.ui.core.BusyIndicator.hide();
            }
            else {
                // let headerDetails = that.oGModel.getProperty("/headerDetails").filter(id => id.APPLICATION_NAME == "DefaultMulti" && id.VARIANTNAME == "defaultMulti");
                // if (headerDetails.length) {
                //     var oTableItems = that.oGModel.getProperty("/fieldDetails").filter(id => id.VARIANTID == headerDetails[0].VARIANTID);
                //     for (var i = 0; i < oTableItems.length; i++) {
                //         if (oTableItems[i].FIELD.includes("Customer Group")) {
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
                //             that.oGModel.setProperty("/defaultCust", oLoc);

                //         }




                //     }

                //     that.oLoc.removeAllTokens();
                //     this.valueHelpDialog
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
                //         that.oGModel.setProperty("/setCust", oLoc);

                //     }
                // }
                // else {
                    that.byId("idMultiInputCG").removeAllTokens();

                // }
                sap.ui.core.BusyIndicator.hide();
            }
        },
        onCreate: function (oEvent) {
            // sap.ui.core.BusyIndicator.show();
            var array = [];
            var details = {};
            if (that.oLoc.getTokens().length > 0) {
                var sLocation = that.byId("idMultiInputCG").getTokens();
            }
            else {
                var sLocation = "";
            }
            var Field1 = that.byId("idLocCG").getText();

            var varName = oEvent.getParameters().name;
            var sDefault = oEvent.getParameters().def;
            var appName = this.getOwnerComponent().getManifestEntry("/sap.app/id");
            if (!sLocation && !sProduct.length === 0) {
                sap.ui.core.BusyIndicator.hide();
                return MessageToast.show("No values selected in filters Configurable Product,Demand Location & Customer Group")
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
                        that.byId("idMatListCG").setModified(false);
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
                that.byId("idMatListCG").setModel(that.viewDetails);
                that.byId("idMatListCG").setDefaultKey(that.UniqueDefKey);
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
        onSettings: function (oEvent) {

            that.settingsDialog.open();
            var aColumns = that.table.getColumns();
            
            var aVisFields = [];


            var aFieldNames = [
                {
                    "name": "Customer Group"
                },
                {
                    "name": "Description"
                },
                {
                    "name": "Authorization Group"
                },
                {
                    "name": "Reserve Field1"
                },
                {
                    "name": "Reserve Field2"
                },
                {
                    "name": "Reserve Field3"
                },
                {
                    "name": "Reserve Field4"
                },
                {
                    "name": "Reserve Field5"
                }
            ]


            for (var i = 0; i < aColumns.length; i++) {
                if (aColumns[i].mProperties.visible == true) {
                    
                    aVisFields.push(aColumns[i].getLabel().getText())
                   
                }
            }
            aFieldNames.forEach(function (e) {
                if (aVisFields.includes(e.name)) {
                    e["select"] = true
                } else {
                    e["select"] = false
                }
            });


            var oModel = new sap.ui.model.json.JSONModel({
                items: aFieldNames
            });

            sap.ui.getCore().byId("idListCG").setModel(oModel);
        },

        onOk: function () {
            var selKey = sap.ui.getCore().byId("idIconTabCG").getSelectedKey();

            if (selKey == "Columns") {
                var aSelected = sap.ui.getCore().byId("idListCG").getSelectedItems();
                var aColumns = that.table.getColumns();

                var aCommonValues = [];
                for (var i = 0; i < aSelected.length; i++) {
                    aCommonValues.push(aSelected[i].mProperties.title)
                }

                aColumns.forEach(function (oColumn) {
                    var oLabel = oColumn.getLabel();   

                    if (oLabel && aCommonValues.includes(oLabel.getText())) {
                        oColumn.setVisible(true);
                    } else {
                        oColumn.setVisible(false);
                    }
                });
                that.onCancel();
            }
            if (selKey == "Sort") {
                that.selSortOrder = sap.ui.getCore().byId("idSortOrdListCG").getSelectedItem().mProperties.title;
                that.selSortBy = sap.ui.getCore().byId("idSortByListCG").getSelectedItem().mProperties.title;
                that._sortTable();
            }
        },

        onValueHelpRequested: function () {

            var oModel = new sap.ui.model.json.JSONModel();
            that.valueHelpDialog.open();

            var aCustGroup = [];
            that.aCustGroups.forEach(e => {
                var obj = {
                    custGroup: e.CUSTOMER_GROUP,
                    select: false
                };
                aCustGroup.push(obj);
            });

            var selectedTokens = that.byId("idMultiInputCG").getTokens();
            var selectedGroups = selectedTokens.map(token => token.getText());

            aCustGroup.forEach(item => {
                if (selectedGroups.includes(item.custGroup)) {
                    item.select = true;
                }
            });

            oModel.setData({
                items: aCustGroup
            });

            sap.ui.getCore().byId("valueHelpDialogCG").setModel(oModel);


        },

        _handleValueHelpClose: function (oEvent) {
            var oTokenLoc = {}, newToken = [];
            var oMultiInput = that.byId("idMultiInputCG")
            oMultiInput.removeAllTokens();
            var selectedContexts = oEvent.getParameter("selectedContexts");
            if (selectedContexts && selectedContexts.length) {
                selectedContexts.forEach(oContext => {
                    oMultiInput.addToken(
                        new sap.m.Token({
                            key: oContext.getObject().custGroup,
                            text: oContext.getObject().custGroup,
                            editable: false

                        })
                    );
                    oTokenLoc = {
                        FIELD: "Customer Group",
                        VALUE: oContext.getObject().custGroup,
                    }
                    newToken.push(oTokenLoc)





                });
            }
            sap.ui.getCore().byId("valueHelpDialogCG").getBinding("items").filter([]);
            newToken = newToken.sort(that.dynamicSortMultiple("VALUE"));
            // if (that.finaloTokens.length > 0) {
            //     that.finaloTokens = that.finaloTokens.sort(that.dynamicSortMultiple("VALUE"));
            // }
            // if (JSON.stringify(newToken) !== JSON.stringify(that.finaloTokens)) {
            //     that.byId("idMatListCG").setModified(true);
            // }




            // if (selectedContexts && selectedContexts.length) {
            //     var existingTokens = oMultiInput.getTokens().map(token => token.getText());

            //     selectedContexts.forEach(oContext => {
            //         var selectedValue = oContext.getObject().custGroup;

            //         if (!existingTokens.includes(selectedValue)) {
            //             var oToken = new sap.m.Token({
            //                 text: selectedValue
            //             });
            //             oMultiInput.addToken(oToken);
            //         }
            //     });
            // }

        },

        onSearch: function () {
            var sQuery1 = that.byId("idSearchCG").getValue();
            var aFilters = [];
            var table = that.byId("idTableCG");
            var oBinding = table.getBinding("rows");

            if (sQuery1) {


                aFilters.push(new Filter({
                    filters: [
                        new Filter("CUSTOMER_GROUP", sap.ui.model.FilterOperator.Contains, sQuery1),
                        new Filter("CUSTOMER_DESC", sap.ui.model.FilterOperator.Contains, sQuery1)

                    ],
                    and: false
                }));
            }
            oBinding.filter(aFilters);
        },

        onGo: function () {
            var aFilters = [];
            var table = that.byId("idTableCG");
            var oBinding = table.getBinding("rows");


            var aTokens = that.byId("idMultiInputCG").getTokens();

            var aSubFilters = [];


            aTokens.forEach(function (oToken) {
                aSubFilters.push(new Filter("CUSTOMER_GROUP", sap.ui.model.FilterOperator.Contains, oToken.getText()));
            });


            if (aSubFilters.length > 0) {
                aFilters.push(new Filter(aSubFilters, false));
            }

            if (aFilters.length > 0) {
                oBinding.filter(new Filter(aFilters, true));
                // that.saveDefaultVariant()
            } else {
                oBinding.filter([]);
            }
        },

        onReset: function () {

            that.byId("idSearchCG").setValue("");
            var oMultiInput = that.byId("idMultiInputCG");
            oMultiInput.removeAllTokens();
            that.onGo();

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

            if (sItemPath == "Export As...") {
                sap.ui.getCore().byId("idInputCG").setValue() == "";
                that.exportDialog.open();
            }
        },
        onDownload: function () {

            var aCols, oSettings, oSheet, oData = [];

            if (sap.ui.getCore().byId("idInputCG").getValue() == "") {
                var sFileName = "Customer Groups";
            }
            else {
                var sFileName = sap.ui.getCore().byId("idInputCG").getValue();
            }
            that.tableData = that.byId("idTableCG").getItems();

            that.tableData.forEach(e => {
                var data = e.getBindingContext().getObject();
                delete data.__metadata;
                oData.push(data)

            })

            var aCols = []
            var aDown = oData;
            for (var j = 0; j < Object.keys(aDown[0]).length; j++) {
                aCols.push({
                    property: Object.keys(aDown[0])[j]
                });
            }


            var oSettings = {
                workbook: {
                    columns: aCols
                },
                dataSource: aDown,
                fileName: sFileName,
                worker: true
            };
            var oSheet = new sap.ui.export.Spreadsheet(oSettings);
            oSheet.build().finally(function () {
                oSheet.destroy();
            });
            sap.m.MessageToast.show("File Downloaded Successfully")
            that.onCancel();
        },

        _handleValueHelpSearch: function (oEvent) {
            var sQuery = oEvent.getSource()._sSearchFieldValue;
            var aFilters = [];
            var list = sap.ui.getCore().byId("valueHelpDialogCG");
            var oBinding = list.getBinding("items");

            if (sQuery) {


                aFilters.push(new Filter({
                    filters: [
                        new Filter("custGroup", sap.ui.model.FilterOperator.Contains, sQuery)


                    ],
                    and: false
                }));
            }
            oBinding.filter(aFilters);

        },

        onFragExport: function () {

            that.onDownload();
        },

        _sortTable: function (bDescending) {

            if (that.selSortBy == "Customer Group") {
                that.colName = "CUSTOMER_GROUP"
            }
            if (that.selSortBy == "Description") {
                that.colName = "CUSTOMER_DESC"
            }
            if (that.selSortBy == "Authorization Group") {
                that.colName = "AUTH_GROUP"
            }
            if (that.selSortBy == "Reserve Field1") {
                that.colName = "RESERVE_FIELD1"
            }
            if (that.selSortBy == "Reserve Field2") {
                that.colName = "RESERVE_FIELD2"
            }
            if (that.selSortBy == "Reserve Field3") {
                that.colName = "RESERVE_FIELD3"
            }
            if (that.selSortBy == "Reserve Field4") {
                that.colName = "RESERVE_FIELD4"
            }
            if (that.selSortBy == "Reserve Field5") {
                that.colName = "RESERVE_FIELD5"
            }

            if (that.selSortOrder == "Ascending") {
                var bDescending = false;
            }
            if (that.selSortOrder == "Descending") {
                var bDescending = true;
            }
            var oTable = this.getView().byId("idTableCG");
            var oBinding = oTable.getBinding("items");

            var sSortField = that.colName;

            if (oBinding) {
                oBinding.sort(new sap.ui.model.Sorter(sSortField, bDescending));
            }

            this.settingsDialog.close();
        },
        saveDefaultVariant: function () {
            var array = [];
            var details = {};
            if (that.oLoc.getTokens().length > 0) {
                var sLocation = that.byId("idMultiInputCG").getTokens();
            }
            else {
                var sLocation = "";
            }
            var Field1 = that.byId("idLocCG").getText();


            if (!sLocation && !sProduct.length === 0) {
                sap.ui.core.BusyIndicator.hide();
                return MessageToast.show("No values selected in filters Configurable Product,Demand Location & Customer Group")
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
            var flag = "N";
            for (var j = 0; j < array.length; j++) {
                array[j].IDNAME = "defaultMulti";
                array[j].App_Name = "DefaultMulti";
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
                    MessageToast.show("Failed to create variant");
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
                oStorage.put("nodeId", 55);
                //Generate a  URL for the second application
                var url = window.location.href.split('#')[0] + hash;
                //Navigate to second app
                sap.m.URLHelper.redirect(url, true);
            }
        },
        onReviewsLoaded:function()
        {
            let oTable = that.byId("idTableCG");
            let oBinding = oTable.getBinding("rows");
            let iTotalItems = oBinding.getLength();
            let oViewModel = this.getView().getModel("viewModel");
            if (!oViewModel) {
                oViewModel = new sap.ui.model.json.JSONModel({
                    tableCount: "(0)"
                });
                this.getView().setModel(oViewModel, "viewModel");
            }
            oViewModel.setProperty("/tableCount", "(" + iTotalItems + ")");
        }



    });
});