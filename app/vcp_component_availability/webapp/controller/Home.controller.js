sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/Filter",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/FilterOperator",
    'sap/ui/export/Spreadsheet',
    "sap/m/MessageToast",
    "../model/formatter"
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */

    function (Controller, Filter, JSONModel, FilterOperator, Spreadsheet, MessageToast, formatter) {
        "use strict";
        var that;
        var aResults;

        return Controller.extend("vcpapp.vcpcompconstraints.controller.Home", {
            formatter: formatter,
            onInit: function () {
                that = this;
                that.skip = 0;
                that.oEmptyModel = new JSONModel();
                that.initialRowCount = 8;

                that.getCalenderWeek();



                // Declaring Location Dialog
                if (!this.oLocDialogFragment) {
                    this.oLocDialogFragment = sap.ui.xmlfragment(
                        "vcpapp.vcpcompconstraints.view.LocDialog",
                        this
                    );
                    this.getView().addDependent(this.oLocDialogFragment);
                }

                sap.ui.core.BusyIndicator.show();
                that.getOwnerComponent().getModel("BModel").read("/getUserPreferences", {
                    filters: [
                        new Filter("PARAMETER", FilterOperator.EQ, "MAX_RECORDS")
                    ],
                    success: function (oData) {
                        that.oGModel.setProperty("/MaxCount", oData.results[0].PARAMETER_VALUE);
                        that.getData();
                    },
                    error: function (oData, error) {
                        console.log(error)
                        sap.ui.core.BusyIndicator.hide();
                    },
                });
                that.getUser();
                // that.getEnable();
                //   that.getCalenderWeek();
            },
            getCalenderWeek: function () {
                that.getOwnerComponent().getModel("BModel").read("/getIBPCalenderWeek", {
                    success: function (oData) {
                        that.oGModel.setProperty("/CalenderWeek", oData.results);
                    },
                    error: function (oData, error) {
                        MessageToast.show("error");
                    },
                });
            },
            getWeekNumber: function (dCurrDate) {
                var dReqDate = new Date(dCurrDate);
                var aCalenderWeek = that.oGModel.getProperty("/CalenderWeek");
                for (var i = 0; i < aCalenderWeek.length; i++) {
                    if (dReqDate >= aCalenderWeek[i].WEEK_STARTDATE && dReqDate <= aCalenderWeek[i].WEEK_ENDDATE) {
                        return aCalenderWeek[i].PERIODDESC;
                        break;
                    }
                }
            },
            onAfterRendering: function () {
                that.deletedArray = [];
                this.viewDetails = new JSONModel();
                that.viewDetails.setSizeLimit(5000);
                this.variantModel = new JSONModel();
                that.variantModel.setSizeLimit(5000);
                //Setting values for from and To Dates
                var dDate = new Date();
                var oDateL = that.getDateFn(dDate);
                //Future 90 days selected date
                var oDateH = new Date(
                    dDate.getFullYear(),
                    dDate.getMonth(),
                    dDate.getDate() + 90
                );
                var oDateH = that.getDateFn(oDateH);
                that.rowData = [];
                that.byId("fromDateCA").setValue(oDateL);
                that.byId("toDateCA").setValue(oDateH);
                that.oGModel = that.getOwnerComponent().getModel("oGModel"); //storing oGModel globally
                that.oi18n = this.getView().getModel("i18n").getResourceBundle(); //storing i18n as Global Variable
                this.oLocList = sap.ui.getCore().byId("LocSlctListCA");
                this.oLoc = this.byId("idlocCA");
                // that.getVariantData();
            },
            //getting data from user
            getData: function () { // Calling service to get the Location data
                that.onLocations();
                // that.aLocDataAll = [];
                // sap.ui.core.BusyIndicator.show();
                // var oModel = that.getOwnerComponent().getModel("BModel");
                // oModel.read("/getfactorylocdesc", {
                //     success: function (oData) {
                //         that.aLocDataAll = oData.results;
                //         oData.results = that.removeDuplicate(oData.results, 'FACTORY_LOC');
                //         that.LocData = oData.results;
                //         sap.ui.core.BusyIndicator.hide();
                //     },
                //     error: function (oData, error) {
                //         sap.ui.core.BusyIndicator.hide();
                //         sap.m.MessageToast.show("error");
                //     },
                // });
            },
            onLocations: function () {
                that.oLocations = [];
                var topCount = that.oGModel.getProperty("/MaxCount");
                // that.getOwnerComponent().getModel("BModel").read("/getfactorylocdesc", {
               // Authentications added to getRolesLocProd service 
                that.getOwnerComponent().getModel("BModel").read("/getRolesLocProd", {
                    // filters: aFilters,
                    filters: [new Filter(
                        "USER",
                        FilterOperator.EQ,
                         this.getUser() 
                    )],
                    urlParameters: {
                        "$skip": that.skip,
                        "$top": topCount
                    },
                    success: function (oData) {
                        if (topCount == oData.results.length) {
                            that.skip += parseInt(topCount);
                            that.oLocations = that.oLocations.concat(oData.results);
                            that.onLocations();
                        } else {
                            that.skip = 0;
                            that.oLocations = that.oLocations.concat(oData.results);
                            that.oLocations = that.removeDuplicate(that.oLocations, 'FACTORY_LOC');
                            that.LocData = that.oLocations
                            sap.ui.core.BusyIndicator.hide();
                        }
                    },
                    error: function (err) {
                        MessageToast.show("Error Loading Component availability Data");
                        sap.ui.core.BusyIndicator.hide();
                    }
                });
            },
            // getCalenderWeek: function () { //Calling service to get CalenderWeek
            //     sap.ui.core.BusyIndicator.show();
            //     that.oGModel = that.getOwnerComponent().getModel("oGModel");
            //     that.getOwnerComponent().getModel("BModel").read("/getIBPCalenderWeek", {
            //         success: function (oData) {
            //             that.oGModel.setProperty("/CalenderWeek", oData.results);
            //             sap.ui.core.BusyIndicator.hide();
            //         },
            //         error: function (_oData, _error) {
            //             sap.m.MessageToast.show("error");
            //             sap.ui.core.BusyIndicator.hide();
            //         },
            //     });
            // },
            /**
             * This function is called when F4 press or value help icon click of location .
             */
            locationValueHelp: function () {
                that.oLocDialogFragment.open();
                var oModel = new sap.ui.model.json.JSONModel();
                oModel.setData({
                    Locitems: that.LocData
                })
                sap.ui.getCore().byId("LocSlctListCA").setModel(oModel); //Binding to select in LocDialog Fragment
            },
            /**
             * Called when something is entered into the search field of component.
             */
            onSearchCompReq: function () {
                var sQuery = that.byId("headSearchCA").getValue();


                // Checking if search value is empty
                if (sQuery != "") {
                    sQuery = sQuery.toUpperCase();
                    var aData = that.oGModel.getProperty("/TData");
                    if (!aData) return;
                    that.searchData = [];

                    for (var i = 0; i < aData.length; i++) {
                        if (
                            aData[i].COMPONENT.toString().toUpperCase().includes(sQuery) ||
                            aData[i].COMP_DESC.toString().toUpperCase().includes(sQuery)
                        ) {
                            that.searchData.push(aData[i]);
                        }
                    }

                    // that.oGModel.setProperty("/TData", that.searchData);
                    // Calling function to generate UI table dynamically based on search data
                    that.TableGenerate(that.searchData);
                } else {
                    var aData = that.oGModel.getProperty("/TData");
                    if (!aData) return;
                    that.searchData = [];

                    for (var i = 0; i < aData.length; i++) {
                        if (
                            aData[i].COMPONENT.toString().toUpperCase().includes(sQuery) ||
                            aData[i].COMP_DESC.toString().toUpperCase().includes(sQuery)
                        ) {
                            that.searchData.push(aData[i]);
                        }
                    }

                    // that.oGModel.setProperty("/TData", that.searchData);
                    // Calling function to generate UI table dynamically based on search data
                    that.TableGenerate(that.searchData);
                    // that.TableGenerate(that.searchData);
                    // that.byId("idCompReqCA").setModel(new JSONModel());
                }
            },
            /**
             * This function is called when a click on GO button to get the data based of filters.
             */
            onGetData: function () {
                that.rowData = [];
                sap.ui.core.BusyIndicator.show();
                that.toggleFooter(false);
                that.byId("headSearchCA").setValue("");
                var Loc = that.byId("idlocCA").getValue();
                var vFromDate = this.byId("fromDateCA").getDateValue();
                var vToDate = this.byId("toDateCA").getDateValue();
                if (
                    Loc &&
                    vFromDate &&
                    vToDate
                ) {
                    vFromDate = that.getDateFn(vFromDate);
                    vToDate = that.getDateFn(vToDate);
                    // calling service based on filters
                    var oModel = that.getOwnerComponent().getModel("BModel");
                    oModel.callFunction("/getCompCapacityWeekly", {
                        method: "GET",
                        urlParameters: {
                            LOCATION_ID: Loc,
                            FROMDATE: vFromDate,
                            TODATE: vToDate
                        },
                        success: function (data) {

                            var rowData = that.removeDuplicate(data.results, "COMPONENT");
                            that.rowData = rowData;
                            try {
                                if (rowData.length > 0) {
                                    let bCritical = that.byId("chkCriticalCA").getProperty("selected");
                                    if (bCritical == true) {
                                        rowData = rowData.filter(r => r.CRITICALKEY == 'X')
                                    }
                                    oModel.read("/getRolesAccess", {
                                        filters: [
                                            new Filter("FACTORY_LOC", FilterOperator.EQ, Loc),
                                            new Filter("USER", FilterOperator.EQ, that.getUser()),
                                        ],
                                        success: function (oData) {
                                            if(oData.results.length>0){
                                                const oAccess ={
                                                    UPDATE:false
                                                }
                                                if(oData.results.findIndex(ind=>ind.UPDATE == true) !=-1){//Any of them has UPDATE as true
                                                    oAccess.UPDATE = true;
                                                }
                                            that.oGModel.setProperty("/oAccess", oAccess)
                                        that.TableGenerate(rowData);
                                    that.toggleFooter(true); //showing footer section that consists of Save button
                                    if(oAccess.UPDATE == true){
                                        that.byId("Save").setVisible(true);
                                        that.byId("FileUploaderId").setVisible(true);
                                    }
                                    else{
                                        that.byId("Save").setVisible(false);
                                        that.byId("FileUploaderId").setVisible(false);
                                    }
                                    that.oGModel.setProperty("/TData", rowData);
                                    // that.saveDefaultVariant()
                                            }
                                            sap.ui.core.BusyIndicator.hide();
                                        },
                                        error: function (oData) {
                                            sap.ui.core.BusyIndicator.hide();
                                        },
                                    });
                                }
                                else {
                                    sap.ui.core.BusyIndicator.hide();
                                    that.byId("idCompReqCA").setModel(new JSONModel());
                                }
                            }
                            catch {
                                sap.ui.core.BusyIndicator.hide();
                                that.byId("idCompReqCA").setModel(new JSONModel());
                            }
                        },
                        error: function () {
                            sap.ui.core.BusyIndicator.hide();
                            sap.m.MessageToast.show(that.oi18n.getText("searchError"));
                            that.byId("idCompReqCA").setModel(new JSONModel());
                        },
                    });
                } else {
                    sap.ui.core.BusyIndicator.hide();
                    sap.m.MessageToast.show(that.oi18n.getText("selectFields"));
                }
            },
            /**
             * This function is called to generate UI table dynamically based on data.
             */
            TableGenerate: function (rowData) {
                if (rowData.length == 0) {
                    sap.ui.core.BusyIndicator.hide();
                }
                var sRowData = {},
                    iRowData = [],
                    weekIndex;
                that.tableData = rowData;
                that.oTable = that.byId("idCompReqCA");
                var fromDate = new Date(that.byId("fromDateCA").getDateValue()),
                    toDate = new Date(that.byId("toDateCA").getDateValue());

                fromDate = that.getDateFn(fromDate);
                toDate = that.getDateFn(toDate);
                let oAccess =  that.oGModel.getProperty("/oAccess")
                // Calling function to generate column names based on dates
                var liDates = that.generateDateseries(fromDate, toDate);
                that.oGModel.setProperty("/WeekDates", liDates);
                // Looping through the data to generate columns
                for (var i = 0; i < that.tableData.length; i++) {
                    sRowData.DemandLocation = that.tableData[i].LOCATION_ID;
                    sRowData.Component = that.tableData[i].COMPONENT;
                    sRowData.Description = that.tableData[i].COMP_DESC;
                    weekIndex = 1;

                    for (let index = 1; index < liDates.length; index++) {
                        let temp = that.tableData[i]["WEEK" + weekIndex];
                        if (temp === -1) {
                            sRowData[liDates[index].CAL_DATE] = "";
                        } else {
                            sRowData[liDates[index].CAL_DATE] = that.tableData[i]["WEEK" + weekIndex];
                        }

                        if(oAccess){
                             sRowData[liDates[index].CAL_DATE+"_UPDATE"] = oAccess.UPDATE;
                        }
                        weekIndex++;
                    }
                    iRowData.push(sRowData);
                    sRowData = {};
                }
                // Adding rows and columns data to JSON Model
                var oModel = new sap.ui.model.json.JSONModel();
                oModel.setData({
                    rows: iRowData,
                    columns: liDates,
                });
                that.oTable.setModel(oModel);
                that.oTable.bindColumns("/columns", function (_sId, oContext) {
                    var columnName = oContext.getObject().CAL_DATE;
                    if (columnName === "Component") {
                        return new sap.ui.table.Column({
                            width: "12rem",
                            label: columnName,
                            // template: columnName,
                            template: new sap.m.ObjectIdentifier({
                                title: "{Description}",
                                text: "{Component}"
                            }),
                        });
                    } else {
                        var iTotalQty = that.getTotalWeekQty(columnName, liDates);
                        //Added to convert the date into week nummber
                        var sWeekIndex = that.getWeekNumber(columnName);
                        var sCalWeek = that.getCalenderWeekOfDate(columnName);
                        var columnText = sCalWeek + " (" + iTotalQty + ")";
                        let sUpdate =columnName+"_UPDATE";
                        return new sap.ui.table.Column({
                            width: "8rem",
                            label: columnText,
                            tooltip: sCalWeek,
                            template: new sap.m.VBox({
                                items: [
                                    new sap.m.Input({
                                        "value": "{" + columnName + "}",
                                         enabled: "{" + sUpdate + "}", 
                                        "liveChange": function (oEvent) { //Allow only numbers
                                            var value = oEvent.getSource().getValue();
                                            if (value) {
                                                var value = value.replace(/[A-Za-z@!#$%*+/^&()_\-{}|.:~`";'<>?,=" "[\]_]/g, "");
                                                oEvent.getSource().setValue(value);
                                            }
                                        }
                                    }).addStyleClass('customTableInput')
                                ]
                            })
                        });
                    }
                });
                that.oTable.bindRows("/rows");
            },
            tableRowsUpdate: function () {
                sap.ui.core.BusyIndicator.hide();
            },
            criticalChange: function () {
                if (that.rowData.length == 0) {
                    return;
                }
                sap.ui.core.BusyIndicator.show(100);
                that.searchData = that.rowData;
                that.FinalData = [];
                that.FinalfilterData = [];
                sap.ui.core.BusyIndicator.show(0);
                checkboxFn();
                function checkboxFn() {
                    sap.ui.core.BusyIndicator.detachOpen(checkboxFn);
                    // that.oTable = that.byId("idCompReqCA");
                    var selectedCri = that.byId("chkCriticalCA").getSelected();
                    if (selectedCri && that.searchData) {
                        that.FinalData = that.searchData.filter(r => r.CRITICALKEY == 'X');
                    } else {
                        that.FinalData = that.searchData;
                    }
                    that.TableGenerate(that.FinalData);
                    that.oGModel = that.getOwnerComponent().getModel("oGModel");
                    that.oGModel.setProperty("/TData", that.FinalData);
                }

            },
            onNavPress: function () { //Help Icon click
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
                    oStorage.put("nodeId", 63);

                    //Generate a  URL for the second application
                    var url = window.location.href.split('#')[0] + hash;
                    //Navigate to second app
                    sap.m.URLHelper.redirect(url, true);
                }
            },
            //Function to reset Data and filters
            onResetDate: function () {
                var dDate = new Date();
                var oDateL = that.getDateFn(dDate);
                //Future 90 days selected date
                var oDateH = new Date(
                    dDate.getFullYear(),
                    dDate.getMonth(),
                    dDate.getDate() + 90
                );
                var oDateH = that.getDateFn(oDateH);

                that.byId("fromDateCA").setValue(oDateL);
                that.byId("toDateCA").setValue(oDateH);
                that.byId("idlocCA").setValue();
                that.byId("chkCriticalCA").setSelected(false);
                // Reset table
                that.byId("idCompReqCA").setModel(that.oEmptyModel);
            },
            //Function to Save Data 
            saveComponent: function () {
                sap.ui.core.BusyIndicator.show(10);
                var timeOut = 0;
                if (that.rowData.length > that.initialRowCount) {
                    timeOut = 500;
                }
                setTimeout(() => {
                    var aComponents = [];
                    const sLocation = that.byId("idlocCA").getValue();
                    var aDates = that.oGModel.getProperty("/WeekDates");
                    that.byId("idCompReqCA").setVisibleRowCount(that.rowData.length);
                    setTimeout(() => {
                        const aRows = this.byId("idCompReqCA").getRows();
                        saveFn(aRows);
                    }, 500);
                    function saveFn(aRows) {
                        aRows.forEach(el => {
                            var aCells = el.getCells();
                            var aComponentName = aCells[0].getText();
                            if (aComponentName) { //To check only rows with components
                                Array.from(aCells).forEach((cell, i) => {
                                    if (i != 0) { //Don't push cells of  component Column
                                        var cellValue = cell.getItems()[0].getValue() ? parseInt(cell.getItems()[0].getValue()) : undefined;
                                        if (cellValue >= 0) {
                                            const obj = {
                                                WEEK_DATE: aDates[i].CAL_DATE,
                                                LOCATION_ID: sLocation,
                                                COMPONENT: aComponentName,
                                                COMPAVAIL_QTY: cellValue
                                            }
                                            aComponents.push(obj);
                                        }
                                    }
                                })
                            }
                        })
                        if (aComponents.length > 0) {
                            sap.ui.core.BusyIndicator.show();
                            var oModel = that.getOwnerComponent().getModel("BModel");
                            oModel.callFunction("/maintainCompCapacity", {
                                method: "GET",
                                urlParameters: {
                                    COMP_CAPACITY: JSON.stringify(aComponents)
                                },
                                success: function () {
                                    sap.ui.core.BusyIndicator.hide();
                                    sap.m.MessageToast.show(that.oi18n.getText("saveSuccess"));
                                    that.onGetData();
                                    that.byId("idCompReqCA").setVisibleRowCount(that.initialRowCount);
                                },
                                error: function () {
                                    sap.ui.core.BusyIndicator.hide();
                                    sap.m.MessageToast.show(that.oi18n.getText("saveError"));
                                    that.byId("idCompReqCA").setVisibleRowCount(that.initialRowCount);
                                },
                            });
                        }
                        else {
                            that.byId("idCompReqCA").setVisibleRowCount(that.initialRowCount);
                        }
                    }
                }, timeOut);

            },
            // clearData:function(){
            //     MessageBox.confirm("Do you want to clear all components data?", {
            //         actions: [MessageBox.Action.OK, MessageBox.Action.CANCEL],
            //         emphasizedAction: MessageBox.Action.OK,
            //         onClose: function (sAction) {
            //             if (sAction == 'OK') {
            //                 var aRows = that.byId("idCompReqCA").getRows();
            //                 aRows.forEach(el => {
            //                     var aCells = el.getCells();
            //                     var aComponentName = aCells[0].getText();
            //                     if (aComponentName) { //To check only rows with components
            //                         Array.from(aCells).forEach((cell, i) => {
            //                             if (i != 0) { 
            //                                 cell.getItems()[0].setValue();
            //                             }
            //                         })
            //                     }
            //                 })
            //             }
            //         }
            //     });
            // },
            //#region LocDialog-Fragment
            /**
             * This function is called when selecting an item in dialogs .
             * @param {object} oEvent -the event information.
             */
            handleSelection: function (oEvent) {
                var aSelectedItems = oEvent.getParameter("selectedItems");
                that.byId("idlocCA").setValue(aSelectedItems[0].getTitle());

                var selectedLocItem = aSelectedItems[0].mProperties.title;
                // that.byId("idlocCA").setValue(selectedLocItem);
                // if (that.oGModel.getProperty("/defaultLocation") !== selectedLocItem) {
                //     that.byId("idMatListCA").setModified(true);
                // }
                that.oGModel.setProperty("/setLocation", selectedLocItem);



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
                if (sId.includes("LocSlctList")) {
                    if (sQuery !== "") {
                        oFilters.push(
                            new Filter({
                                filters: [
                                    new Filter("FACTORY_LOC", FilterOperator.Contains, sQuery),
                                    new Filter("LOCATION_DESC", FilterOperator.Contains, sQuery),
                                ],
                                and: false,
                            })
                        );
                    }
                    sap.ui.getCore().byId("LocSlctListCA").getBinding("items").filter(oFilters);
                }
                else if (sId.includes("GenSearch")) {
                    if (sQuery !== "") {
                        oFilters.push(
                            new Filter({
                                filters: [
                                    new Filter("VARIANTNAME", FilterOperator.Contains, sQuery),
                                    new Filter("USER", FilterOperator.Contains, sQuery),
                                    // new Filter("SCOPE", FilterOperator.Contains, sQuery)
                                ],
                                and: false,
                            })
                        );
                    }
                    sap.ui.getCore().byId("varNameListCA").getBinding("items").filter(oFilters);
                }
            },
            //#endregion

            //#region Common Function
            removeDuplicate: function (array, key) { //Function to remove duplicates in an array
                var check = new Set();
                return array.filter(obj => !check.has(obj[key]) && check.add(obj[key]));
            },
            /**
             * This function is called when generating Date series for column names.
             * Column names will generate based on From and To dates
             * @param {object} imFromDate -From Date, imToDate - To Date.
             */
            generateDateseries: function (imFromDate, imToDate) {
                var lsDates = {},
                    liDates = [];
                var vDateSeries = imFromDate;

                lsDates.CAL_DATE = "Component";
                liDates.push(lsDates);
                lsDates = {};
                // Calling function to get the next Sunday date of From date
                lsDates.CAL_DATE = that.getNextMonday(vDateSeries);
                vDateSeries = lsDates.CAL_DATE;
                liDates.push(lsDates);
                lsDates = {};
                while (vDateSeries <= imToDate) {
                    // Calling function to add Days
                    vDateSeries = that.addDays(vDateSeries, 7);
                    if (vDateSeries > imToDate) {
                        break;
                    }
                    // Calling function to get the next Sunday date of From date
                    lsDates.CAL_DATE = vDateSeries;
                    liDates.push(lsDates);
                    lsDates = {};
                }
                // remove duplicates
                var lireturn = liDates.filter((obj, pos, arr) => {
                    return (
                        arr.map((mapObj) => mapObj.CAL_DATE).indexOf(obj.CAL_DATE) == pos
                    );
                });
                return lireturn;
            },
            /**
             * This function is called to get the next sunday date.
             * @param {object} imDate - From Date.
             */
            getNextMonday: function (imDate) {
                var vDate, vMonth, vYear;
                const lDate = new Date(imDate);
                var timeOffsetInMS = lDate.getTimezoneOffset() * 60000;
                lDate.setTime(lDate.getTime() + timeOffsetInMS);
                let lDay = lDate.getDay();
                // if (lDay !== 0) lDay = 7 - lDay;
                // lDay = lDay + 1;
                if (lDay === 1) {
                    lDay = 0;
                } else {
                    if (lDay !== 0) lDay = 7 - lDay;
                    lDay = lDay + 1;
                }
                const lNextSun = new Date(
                    lDate.getFullYear(),
                    lDate.getMonth(),
                    lDate.getDate() + lDay
                );
                vDate = lNextSun.getDate();
                vMonth = lNextSun.getMonth() + 1;
                vYear = lNextSun.getFullYear();
                if (vDate < 10) {
                    vDate = "0" + vDate;
                }
                if (vMonth < 10) {
                    vMonth = "0" + vMonth;
                }
                return vYear + "-" + vMonth + "-" + vDate;

                // return lNextSun.toISOString().split('T')[0];
            },
            /**
             * Adding days to generate sequence of dates
             */
            addDays: function (imDate, imDays) {
                var vDate, vMonth, vYear;
                const lDate = new Date(imDate);
                var timeOffsetInMS = lDate.getTimezoneOffset() * 60000;
                lDate.setTime(lDate.getTime() + timeOffsetInMS);
                const lNextWeekDay = new Date(
                    lDate.getFullYear(),
                    lDate.getMonth(),
                    lDate.getDate() + imDays
                );
                vDate = lNextWeekDay.getDate();
                vMonth = lNextWeekDay.getMonth() + 1;
                vYear = lNextWeekDay.getFullYear();
                if (vDate < 10) {
                    vDate = "0" + vDate;
                }
                if (vMonth < 10) {
                    vMonth = "0" + vMonth;
                }
                return vYear + "-" + vMonth + "-" + vDate;
            },
            getTotalWeekQty: function (sWeekDate, liDates) {
                var liDates = liDates;
                var iWeekIndex = 0;
                var iTotalQty = 0;
                for (let index = 1; index < liDates.length; index++) {
                    iWeekIndex = iWeekIndex + 1;
                    if (liDates[index].CAL_DATE === sWeekDate) {
                        break;
                    }
                }
                // Looping through the data to generate columns SUM
                for (var i = 0; i < that.tableData.length; i++) {
                    if (that.tableData[i]["WEEK" + iWeekIndex] !== -1) {
                        iTotalQty = iTotalQty + parseInt(that.tableData[i]["WEEK" + iWeekIndex]);
                    }
                }
                return iTotalQty;
            },
            getWeekNumber: function (dInpDate) {
                var dCurrentDate = new Date(dInpDate);
                var dStartDate = new Date(dCurrentDate.getFullYear(), 0, 1);
                var iDays = Math.floor((dCurrentDate - dStartDate) / (24 * 60 * 60 * 1000));
                var iWeek = Math.ceil(iDays / 7);
                var bLeapYear = this.checkLeapYear(dCurrentDate.getFullYear());
                if (bLeapYear === true) {
                    iWeek = iWeek + 1;
                }
                iWeek = "W" + iWeek;
                return iWeek;
            },
            /**
             * Check if the year is a leap year or not
             */
            checkLeapYear: function (iYear) {
                return (iYear % 100 === 0) ? (iYear % 400 === 0) : (iYear % 4 === 0);
            },
            getCalenderWeekOfDate: function (dCurrDate) {
                var dReqDate = new Date(dCurrDate);
                var aCalenderWeek = that.oGModel.getProperty("/CalenderWeek");
                for (var i = 0; i < aCalenderWeek.length; i++) {
                    if (dReqDate >= aCalenderWeek[i].WEEK_STARTDATE && dReqDate <= aCalenderWeek[i].WEEK_ENDDATE) {
                        return aCalenderWeek[i].PERIODDESC;
                    }
                }
            },
            /**
             * This function is called to convert the input dates to Date String.
             * @param {object} imDate - Contains Date
             */
            getDateFn: function (imDate) {
                var vMonth, vDate, exDate;
                var vMnthFrm = imDate.getMonth() + 1;

                if (vMnthFrm < 10) {
                    vMonth = "0" + vMnthFrm;
                } else {
                    vMonth = vMnthFrm;
                }

                if (imDate.getDate() < 10) {
                    vDate = "0" + imDate.getDate();
                } else {
                    vDate = imDate.getDate();
                }
                return (imDate = imDate.getFullYear() + "-" + vMonth + "-" + vDate);
            },
            toggleFooter(flag) { //Hide or show footer based on Table Data
                var oObjectPageLayout = this.byId("ObjectPageLayoutCA");
                oObjectPageLayout.setShowFooter(flag);
            },
            //#endregion
            downloadTemplate: function () {
                sap.ui.core.BusyIndicator.show(10);
                var timeOut = 0;
                if (that.rowData.length > that.initialRowCount) {
                    timeOut = 500;
                }
                setTimeout(() => {
                    var oSettings, oSheet, ofileName = 'COMPONENT_AVAILABILITY.xlsx';
                    var aComponents = [];
                    var aDates = that.oGModel.getProperty("/WeekDates");
                    const sLocation = that.byId("idlocCA").getValue();
                    that.byId("idCompReqCA").setVisibleRowCount(that.rowData.length);
                    setTimeout(() => {
                        const aRows = this.byId("idCompReqCA").getRows();
                        download(aRows);
                    }, 500);
                    function download(aRows) {
                        Array.from(aRows).forEach(el => {
                            var aCells = el.getCells();
                            var sComponentName = aCells[0].getText();
                            if (sComponentName != "") {
                                Array.from(aCells).forEach((cell, i) => {
                                    if (i != 0) { //Don't push cells of  Component Column
                                        let currentCell = cell.getItems()[0];
                                        let cellValue = currentCell.getValue() ? parseInt(currentCell.getValue()) : '';
                                        let iRowIndex = aComponents.findIndex(f => f.Component == sComponentName);
                                        if (iRowIndex == -1) {
                                            const obj = {
                                                Component: sComponentName,
                                                Location: sLocation,
                                            }
                                            obj[aDates[i].CAL_DATE] = cellValue
                                            aComponents.push(obj);
                                        }
                                        else {
                                            aComponents[iRowIndex][aDates[i].CAL_DATE] = cellValue
                                        }

                                    }
                                })
                            }

                        })
                        //Excel Columns creation
                        var aCols = [{
                            "label": "ManufacturingLocation",
                            "property": "Location",
                            "width": 12
                        }];
                        aDates.forEach((el, index) => {
                            if (index == 0) {
                                const obj = {
                                    "label": "Component",
                                    "property": "Component",
                                    "width": 12
                                }
                                aCols.push(obj);
                            }
                            else {
                                const obj = {
                                    label: el.CAL_DATE,
                                    property: el.CAL_DATE,
                                    textAlign: "right",
                                    type: "number",
                                    width: 10
                                }
                                aCols.push(obj);
                            }
                        })
                        oSettings = {
                            workbook: {
                                columns: aCols,
                                context: {
                                    sheetName: 'Sheet1'
                                }
                            },
                            dataSource: aComponents,
                            fileName: ofileName
                        };
                        if (oSettings.dataSource.length > 0) {
                            oSheet = new Spreadsheet(oSettings);
                            oSheet.build();
                        }
                        that.byId("idCompReqCA").setVisibleRowCount(that.initialRowCount);
                        sap.ui.core.BusyIndicator.hide();
                    }
                }, timeOut);

            },
            uploadData: function (e) {
                sap.m.MessageToast.show("File Import in-Process");
                this.importExcel(e.getParameter("files") && e.getParameter("files")[0]);
            },
            importExcel: function (file) {
                if (file.type.endsWith("spreadsheetml.sheet") == false) {
                    return sap.m.MessageToast.show("Please upload only files of type XLSX");
                }
                sap.ui.core.BusyIndicator.show();
                var excelData = [], aSaveData = [];
                try {
                    if (file && window.FileReader) {
                        var reader = new FileReader();
                        reader.onload = function (e) {
                            var data = e.target.result;
                            var workbook = XLSX.read(data, {
                                type: 'binary'
                            });
                            workbook.SheetNames.forEach(function (sheetName) {
                                excelData = XLSX.utils.sheet_to_row_object_array(workbook.Sheets[sheetName]);
                            });
                            if (excelData.length > 0) {
                                excelData.forEach(el => {
                                    if (el.Component) {
                                        Object.entries(el).forEach(x => {
                                            if (!x[0].includes("Component") && !x[0].includes("Location")) {
                                                const obj = {
                                                    COMPONENT: el.Component,
                                                    LOCATION_ID: el.ManufacturingLocation,
                                                    WEEK_DATE: x[0],
                                                    COMPAVAIL_QTY: parseInt(x[1])
                                                }
                                                aSaveData.push(obj)
                                            }
                                        })
                                    }
                                })
                            }
                            else {
                                sap.ui.core.BusyIndicator.hide();
                                return sap.m.MessageToast.show("Please Upload Valid Data!")
                            }
                            sap.ui.core.BusyIndicator.hide();
                            if (aSaveData.length > 0) {
                                sap.ui.core.BusyIndicator.show();
                                var oModel = that.getOwnerComponent().getModel("BModel");
                                oModel.callFunction("/maintainCompCapacity", {
                                    method: "GET",
                                    urlParameters: {
                                        COMP_CAPACITY: JSON.stringify(aSaveData)
                                    },
                                    success: function () {
                                        sap.ui.core.BusyIndicator.hide();
                                        sap.m.MessageToast.show(that.oi18n.getText("saveSuccess"));
                                        that.onGetData();
                                    },
                                    error: function () {
                                        sap.ui.core.BusyIndicator.hide();
                                        sap.m.MessageToast.show(that.oi18n.getText("saveError"));
                                    },
                                });
                            }
                        };
                        reader.onerror = function (ex) {
                            console.log(ex);
                            sap.ui.core.BusyIndicator.hide();
                        };
                        reader.readAsBinaryString(file);
                    }
                    else {
                        sap.ui.core.BusyIndicator.hide();
                    }
                }
                catch {
                    sap.ui.core.BusyIndicator.hide();
                }

            },
            getUser: function () {
                let vUser;
                if (sap.ushell.Container) {
                    let email = sap.ushell.Container.getService("UserInfo").getUser().getEmail();
                    vUser = (email) ? email : "";
                }
                 if(!vUser){
                vUser='null';
            }
                return vUser;
            },
            // getEnable: function () {
            //     var oModel = this.getOwnerComponent().getModel("BModel");
            //     var vUser = this.getUser();
            //     var oEntry = {
            //         USERDATA: []
            //     };
            //     let oParamVals = {
            //         USEREMAIL: vUser
            //     };
            //     oEntry.USERDATA.push(oParamVals);
            //     oModel.callFunction("/genUserAppVisibility", {
            //         method: "GET",
            //         urlParameters: {
            //             FLAG: 'G',
            //             USERDATA: JSON.stringify(oEntry.USERDATA)
            //         },
            //         success: function (oData) {

            //             aResults = oData.results;


            //             if (aResults.length > 0) {
            //                 var isUserLoggedIn = true;
            //             }
            //             if (isUserLoggedIn) {
            //                 if (aResults[0].UPDATE_CHK == "disabled") {
            //                     that.byId("Save").setEnabled(false);
            //                     that.byId("FileUploaderId").setEnabled(false);
            //                 }
            //             }
            //             else {
            //                 that.byId("Save").setEnabled(false);
            //                 that.byId("FileUploaderId").setEnabled(false);
            //             }
            //         },
            //         error: function (oData, error) {
            //             MessageToast.show("error");
            //         },
            //     });
            // },
            //#Variant Code Start//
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
                            that.viewDetails.setData({
                                items12: uniqueName
                            });
                            that.varianNames = uniqueName;
                            that.byId("idMatListCA").setModel(that.viewDetails);
                            that.UniqueDefKey = uniqueName[0].VARIANTID;
                            that.byId("idMatListCA").setDefaultKey(uniqueName[0].VARIANTID);
                            that.byId("idMatListCA").setSelectedKey(uniqueName[0].VARIANTID);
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
                                    that.byId("idMatListCA").setDefaultKey((oData.results[i].VARIANTID));
                                    that.byId("idMatListCA").setSelectedKey((oData.results[i].VARIANTID))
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
                            that.variantModel.setData({
                                items12: uniqueName
                            });
                            that.varianNames = uniqueName;
                            that.oGModel.setProperty("/defaultDetails", defaultDetails);
                            that.byId("idMatListCA").setModel(that.variantModel);
                            if (that.oGModel.getProperty("/newVaraintFlag") === "X") {
                                var newVariant = that.oGModel.getProperty("/newVariant");
                                that.handleSelectPress(newVariant[0].VARIANTNAME);
                                if (newVariant[0].DEFAULT === "Y") {
                                    that.UniqueDefKey = newVariant[0].VARIANTID;
                                    that.byId("idMatListCA").setDefaultKey((newVariant[0].VARIANTID));
                                }
                                that.byId("idMatListCA").setSelectedKey((newVariant[0].VARIANTID))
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
                            that.byId("idMatListCA").setModel(that.viewDetails);
                            var Default = "Standard";
                            if (that.oGModel.getProperty("/newVaraintFlag") === "X") {
                                var newVariant = that.oGModel.getProperty("/newVariant");
                                that.handleSelectPress(newVariant[0].VARIANTNAME);
                                if (newVariant[0].DEFAULT === "Y") {
                                    that.UniqueDefKey = newVariant[0].VARIANTID;
                                    that.byId("idMatListCA").setDefaultKey((newVariant[0].VARIANTID));
                                }
                                that.byId("idMatListCA").setSelectedKey((newVariant[0].VARIANTID))
                                that.oGModel.setProperty("/newVaraintFlag", "");
                            } else {
                                that.UniqueDefKey = uniqueName[0].VARIANTID;
                                that.byId("idMatListCA").setDefaultKey((uniqueName[0].VARIANTID));
                                that.byId("idMatListCA").setSelectedKey((uniqueName[0].VARIANTID));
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
            removeDuplicate: function (array, key) {
                var check = new Set();
                return array.filter(obj => !check.has(obj[key]) && check.add(obj[key]));
            },
            /**
          * On selection of VIEW in POPOVER fragment.
          * @param {*} oEvent 
          */
            handleSelectPress: function (oEvent) {
                sap.ui.core.BusyIndicator.show();
                var oLoc, oProd, oTokens = {}, custToken = [];
                that.locProdFilters = [];
                that.finaloTokens = [];
                var oTableItems = that.oGModel.getProperty("/variantDetails");
                that.byId("idMatListCA").setModified(false);
                var appName = this.getOwnerComponent().getManifestEntry("/sap.app/id");

                that.oGModel.setProperty("/setLocation", '');

                that.oGModel.setProperty("/defaultLocation", "");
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
                            if (oTableItems[i].FIELD.includes("Loc")) {
                                oLoc = oTableItems[i].VALUE;
                                that.oGModel.setProperty("/defaultLocation", oLoc);
                                var sFilter = new sap.ui.model.Filter({
                                    path: "LOCATION_ID",
                                    operator: sap.ui.model.FilterOperator.EQ,
                                    value1: oTableItems[i].VALUE,
                                });
                                that.locProdFilters.push(sFilter);

                            }

                        }
                    }

                    this.oLocDialogFragment
                        .getAggregation("_dialog")
                        .getContent()[1]
                        .removeSelections();
                    if (oLoc) {
                        that.oLoc.setValue(oLoc);
                        that.oGModel.setProperty("/setLocation", oLoc);
                    }
                    sap.ui.core.BusyIndicator.hide();
                }
                else {
                    // let headerDetails = that.oGModel.getProperty("/headerDetails").filter(id => id.APPLICATION_NAME == "DefaultSingle" && id.VARIANTNAME == "defaultSingle");
                    // if (headerDetails.length) {
                    //     var oTableItems = that.oGModel.getProperty("/fieldDetails").filter(id => id.VARIANTID == headerDetails[0].VARIANTID);
                    //     for (var i = 0; i < oTableItems.length; i++) {
                    //         if (oTableItems[i].FIELD.includes("Manufacturing Location")) {
                    //             oLoc = oTableItems[i].VALUE;
                    //             that.oGModel.setProperty("/defaultLocation", oLoc);
                    //             var sFilter = new sap.ui.model.Filter({
                    //                 path: "LOCATION_ID",
                    //                 operator: sap.ui.model.FilterOperator.EQ,
                    //                 value1: oTableItems[i].VALUE,
                    //             });
                    //             that.locProdFilters.push(sFilter);

                    //         }


                    //     }

                    //     this.oLocDialogFragment
                    //         .getAggregation("_dialog")
                    //         .getContent()[1]
                    //         .removeSelections();
                    //     if (oLoc) {
                    //         that.oLoc.setValue(oLoc);
                    //         that.oGModel.setProperty("/setLocation", oLoc);
                    //     }
                    // }
                    // else {
                    that.byId("idlocCA").setValue();
                    // }
                    sap.ui.core.BusyIndicator.hide();
                    //do nothing
                }
            },

            /**
             * On Press of drop down button
             * @param {*} oEvent 
             */
            onDropDownPress: function (oEvent) {
                var count = 0;
                if (oEvent.getSource().getPressed()) {
                    this._popOver.openBy(oEvent.getSource());
                    var locDetails = that.byId("idlocCA").getValue();
                    var locDefault = that.oGModel.getProperty("/selectedLocation");
                    var selectedID = that.byId("idVariantName").getText();
                    if (selectedID !== "Standard" && that.oGModel.getProperty("/saveBtn") !== "X") {
                        if (locDetails !== locDefault) {
                            sap.ui.getCore().byId("idSave").setVisible(true);
                            sap.ui.getCore().byId("idSave").setType("Emphasized");
                        }
                        else {
                            sap.ui.getCore().byId("idSave").setVisible(false);
                        }
                    } else {
                        sap.ui.getCore().byId("idSave").setVisible(false);
                        sap.ui.getCore().byId("idSave").setType("Emphasized");
                    }
                }
                else {
                    this._popOver.close();
                }
            },
            /**
           * Opening the NameVariant fragment on press of "SaveAs" in popover fragment
           */
            onVariantSave: function () {
                that.byId("idDropDown").setPressed(false);
                that._popOver.close();
                that._nameFragment.open();
                sap.ui.getCore().byId("idInput").setValue();
                sap.ui.getCore().byId("idInput").setValueState("None");
                sap.ui.getCore().byId("idSaveBtn").setEnabled(true);
            },
            /**
            * Closing the namevariant fragment
            */
            onSaveClose: function () {
                that._nameFragment.close();
            },
            /**
            * Creating a new VIEW on press of save in NameVariant fragment
            * @param {*} oEvent 
            */
            onCreate: function (oEvent) {
                sap.ui.core.BusyIndicator.show();
                var array = [];
                var details = {};
                var sLocation = that.byId("idlocCA").getValue();
                var Field1 = that.byId("LocCA").getText();
                var varName = oEvent.getParameters().name;
                var sDefault = oEvent.getParameters().def;
                var appName = this.getOwnerComponent().getManifestEntry("/sap.app/id");
                if (!sLocation.length === 0) {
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
                        details = {
                            Field: Field1,
                            FieldCenter: (1).toString(),
                            Value: sLocation,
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
                            that.byId("idMatListCA").setModified(false);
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
            /**
           * Opening the VariantNames fragment on press of "Manage" in popover fragment
           * @param {*} oEvent 
           */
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
                    that.byId("idMatListCA").setModel(that.viewDetails);
                    that.byId("idMatListCA").setDefaultKey(that.UniqueDefKey);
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
                else {
                    that.onAfterRendering();
                }
                sap.ui.core.BusyIndicator.hide();
            },

            /**
            * Closing the VariantNames fragment
            */
            handleManageClose: function () {
                sap.ui.getCore().byId("_IDGenSearchField1CA").setValue();
                if (this._manageVariant) {
                    that._manageVariant.destroy(true);
                    that._manageVariant = "";
                    that.oGModel.setProperty('/deletedFlag', "X");
                }
            },
            /**
           * Deleting the selected view in VariantNames fragment
           */
            onViewDelete: function (oEvent) {
                var details = {};
                var deletedItem = parseInt(oEvent.getSource().getParent().getCells()[3].getText());
                var deletedItemName = oEvent.getSource().getParent().getCells()[0].getText();
                details = {
                    ID: deletedItem,
                    NAME: deletedItemName
                }
                that.deletedArray.push(details);
                details = {};
                var selectedItem = oEvent.getSource().getParent();
                var source = sap.ui.getCore().byId("varNameListCA");
                source.removeItem(selectedItem);
                that.oGModel.setProperty('/deletedFlag', "X");
            },
            /**
            * Saving the public/private property on click of save in VariantNames fragment. 
            */
            /**
            * Save the current view if any changes in the existing properties.
            */
            onSave: function () {
                var updatedDetails = {};
                var updatedArray = [];
                var selectedItem = sap.ui.getCore().byId("idMatListCA");
                if (selectedItem.getSelectedItem() !== null) {
                    var Default = selectedItem.getSelectedItem().getBindingContext().getObject().DEFAULT;
                    var VariantId = selectedItem.getSelectedItem().getBindingContext().getObject().VARIANTID;
                    var VariantName = selectedItem.getSelectedItem().getBindingContext().getObject().VARIANTNAME;

                } else {
                    var defaulDetails1 = that.oGModel.getProperty("/defaultDetails");
                    var VariantId = defaulDetails1[0].VARIANTID;
                    var VariantName = defaulDetails1[0].VARIANTNAME;
                    var Default = "Y";
                }
                if (that.oLoc.getValue()) {
                    var sLocation = that.byId("idlocCA").getValue();
                }

                var Field1 = that.byId("idlocCA").getParent().getItems()[0].getText();
                if (!sLocation) {
                    that._popOver.close();
                    return MessageToast.show("No values for filters in Manufacturing Location");
                }
                if (VariantName) {
                    if (that.oLoc.getValue()) {
                        updatedDetails = {
                            Field: Field1,
                            FieldCenter: (1).toString(),
                            Value: sLocation,
                            FAVOURITE: "N",
                            Default: Default
                        }
                        updatedArray.push(updatedDetails);
                    }
                    for (var j = 0; j < updatedArray.length; j++) {
                        updatedArray[j].ID = VariantId;
                        updatedArray[j].IDNAME = VariantName;
                        updatedArray[j].App_Name = "Component Availability"
                    }


                    this.getView().getModel("BModel").callFunction("/createVariant", {
                        method: "GET",
                        urlParameters: {
                            Flag: "E",
                            USER: that.oGModel.getProperty("/UserId"),
                            VARDATA: JSON.stringify(updatedArray)
                        },
                        success: function (oData) {
                            that.oGModel.setProperty("/newVariant", oData.results);
                            that.oGModel.setProperty("/newVaraintFlag", "X");
                            that.onAfterRendering();
                            that._popOver.close();
                            that.byId("idDropDown").setPressed(false);
                        },
                        error: function (error) {

                            MessageToast.show("Failed to update variant");
                        },
                    });
                } else {
                    MessageToast.show("Please fill View Name");
                }
            },
            /**
          * Checking if view name already exists
          * @param {*} oEvent 
          */
            checkName: function (oEvent) {
                var sQuery = oEvent.getParameter("value") || oEvent.getParameter("newValue");
                var uniqueNames = that.oGModel.getProperty("/viewNames");
                for (var i = 0; i < uniqueNames.length; i++) {
                    if (sQuery === uniqueNames[i].VARIANTNAME) {
                        sap.ui.getCore().byId("idInput").setValueState("Error");
                        break;
                    } else {
                        sap.ui.getCore().byId("idInput").setValueState("None");
                        sap.ui.getCore().byId("idSaveBtn").setEnabled(true);
                    }
                }
                if (sap.ui.getCore().byId("idInput").getValueState() === "Error") {
                    sap.ui.getCore().byId("idSaveBtn").setEnabled(false);
                }
            },
            /**
            * 
            */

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
            saveDefaultVariant: function () {
                var array = [];
                var details = {};
                var sLocation = that.byId("idlocCA").getValue();
                var Field1 = that.byId("LocCA").getText();

                if (!sLocation.length === 0) {
                    sap.ui.core.BusyIndicator.hide();
                    return;
                }

                if (sLocation) {
                    details = {
                        Field: Field1,
                        FieldCenter: (1).toString(),
                        Value: sLocation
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
        });
    });