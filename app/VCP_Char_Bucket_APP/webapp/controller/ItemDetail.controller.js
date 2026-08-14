sap.ui.define(
    [
        "vcpapp/vcpappcharvaluebucket/controller/BaseController",
        "sap/m/MessageToast",
        "sap/ui/model/Sorter",

        "sap/m/MessageBox",
        "sap/ui/model/json/JSONModel",
        "sap/ui/model/Filter",
        "sap/ui/model/FilterOperator",
        "sap/ui/Device",
        "sap/ui/core/Fragment",
        "vcpapp/vcpappcharvaluebucket/model/formatter"
    ],
    function (
        BaseController,
        MessageToast,
        Sorter,
        MessageBox,
        JSONModel,
        Filter,
        FilterOperator,
        Device,
        Fragment,
        formatter
    ) {
        "use strict";
        var that, oGModel;
        var aResults;
        var oRangeVlaues = [];


        return BaseController.extend("vcpapp.vcpappcharvaluebucket.controller.ItemDetail", {
            /**
             * Called when a controller is instantiated and its View controls (if available) are already created.
             * Can be used to modify the View before it is displayed, to bind event handlers and do other one-time initialization.
             */
            onInit: function () {
                that = this;
                that.pressCount = 0;
                that.oGModel = that.getOwnerComponent().getModel("oGModel");
                this.oModel = this.getOwnerComponent().getModel();
                this.bus = sap.ui.getCore().getEventBus();
                //   that.byId("saveCB").setEnabled(false);
                //  that.byId("cancel").setEnabled(false);
                // Declaring JSON Models and size limit
                // that.oCharModel = new JSONModel();
                // this.oCharModel.setSizeLimit(1000);
                // that.charnameModel = new JSONModel();
                // that.custGrpnameModel = new JSONModel();
                // that.charvalueModel = new JSONModel();
                that.oTableData = [];
                // that.ListModel = new JSONModel();
                // that.custModel = new JSONModel();
                // that.locModel = new JSONModel();
                // that._oCore = sap.ui.getCore();
                //  that.getEnable()
                this.getOwnerComponent().getModel("BModel").read("/getProdClsChar", {
                    success: function (oData) {
                        let Uniq = Array.from(new Set(oData.results.map(item => item.CHAR_NUM)))
                            .map(CHAR_NUM => oData.results.find(item => item.CHAR_NUM === CHAR_NUM));
                        that.Products = Uniq
                        that.oGModel.setProperty("/getProdClsChar", that.Products)
                    },
                    error: function (oData, error) {
                        MessageToast.show("error");
                    },
                });

            },

            handleMidClose: function (oEvent) {
                var oFCL = this.oView.getParent().getParent();
                oFCL.setLayout(sap.f.LayoutType.StartColumnFullScreen)
                // sap.ui.controller("vcpapp.vcpappcharvaluebucket.controller.Home").onTab()
            },

            Bucket: function () {
                this.getOwnerComponent().getModel("BModel").read("/getCharValBucket", {
                    success: function (oData) {
                        that.Bucket = oData.results
                        that.oGModel.setProperty("/getCharValBucket", oData.results)
                    },
                    error: function (oData, error) {
                        MessageToast.show("error");
                    },
                });
            },

            oGridGenerate: function () {

                that.onAddRowPress();
                //  that.onAfterRendering();
            },
            onAddRowPress: function () {
                var oTableModel = this.getView().byId("mytableCB").getModel();
                var oTableData = oTableModel.getProperty("/rows");
                var oTab = that.byId("mytableCB")
                if (oTab.getItems().length > 0) {
                    that.byId("idCreateCB").setEnabled(false)
                    oTableModel.setProperty("/rows", oTableData);
                    // oTableData.push({
                    //     column1: "",
                    //     column2: "",
                    //     column3: "",
                    //     column4: ""
                    //     // Add more columns as needed
                    // });
                } else {
                    for (var i = 0; i < 10; i++) {
                        oTableData.push({
                            column1: "",
                            column2: "",
                            column3: "",
                            column4: ""
                            // Add more columns as needed
                        });
                    }
                }

                oTableModel.setProperty("/rows", oTableData);
            },
            onReset: function () {

            },
            // rendering
            onAfterRendering: function () {
                var that = this;
                that.multiDel = [];
                that.pressCount = 0;
                that.Newfunc();
                var oFilters = [];
                var oValue = that.oGModel.getProperty("/ClikedData");
                var oFilter = oValue['CHAR_TYPE'];
                var oCharNum = oValue['CHAR_NUM'];
                // var oClassNum = oValue['CLASS_NUM'];
                if (oFilter === "CHAR") {
                    MessageToast.show("No num values for selected selection")
                    that.byId("idCreateCB").setEnabled(false);
                    that.byId("idEditCB").setEnabled(false);
                    that.byId("idAddrowCB").setEnabled(false);
                    that.byId("idDelete").setEnabled(false);
                    that.byId("saveCB").setEnabled(false);
                    that.byId("cancel").setEnabled(false);
                    return false;
                }

                var sFilter = new sap.ui.model.Filter({
                    path: "CHAR_NUM",
                    operator: sap.ui.model.FilterOperator.EQ,
                    value1: oCharNum,
                });
                oFilters.push(sFilter);

                sap.ui.core.BusyIndicator.show();
                that.getOwnerComponent().getModel("BModel").read("/getCharValBucket", {
                    filters: oFilters,
                    success: function (oData) {
                        //    that.byId("saveCB").setEnabled(false);
                        sap.ui.core.BusyIndicator.hide();
                        var ofilterData = [];
                        that.Bucket = oData.results;
                        oData.results.sort(function (a, b) {
                            return a.RANGE_FROM - b.RANGE_TO; // Sort in ascending order
                        });
                        // ofilterData = oData.results;
                        that.oGModel.setProperty("/getCharValBucket", oData.results);
                        for (var i = 0; i < oData.results.length; i++) {
                            // if (oData.results[i].CHAR_NUM === oCharNum && oData.results[i].CLASS_NUM === oClassNum) {
                            //     ofilterData.push(oData.results[i]);
                            // }
                            if (oData.results[i].CHAR_NUM === oCharNum) {
                                ofilterData.push(oData.results[i]);
                            }
                        }
                        that.oGModel.setProperty("/ofilterData", ofilterData)
                        if (ofilterData.length >= 1) {
                            // Fill up to 10 rows if the data exists but is insufficient

                            while (ofilterData.length < 10) {
                                ofilterData.push({
                                    column1: "",
                                    column2: "",
                                    column3: "",
                                    column4: ""
                                });
                            }

                        } else {
                            that.byId("idCreateCB").setEnabled(true);
                            var oTabModel = new sap.ui.model.json.JSONModel({
                                rows: ofilterData
                            });
                        }
                        var oTabModel = new sap.ui.model.json.JSONModel({
                            rows: ofilterData
                        });

                        that.getView().byId("mytableCB").setModel(oTabModel);
                        that.onTable();
                        // var data = {
                        //     "Filledrows": that.Tablth,
                        //     "Remainingrows": 20-that.Tablth,

                        // }
                        // var oModel1 = new sap.ui.model.json.JSONModel();
                        // // Set the data to the model
                        // oModel1.setData(data);
                        // that.getView().setModel(oModel1);
                        // var oData = {
                        //     tableData: [
                        //         { Filledrows: that.Tablth , remainingrows: 20-that.Tablth }

                        //         // ... other rows
                        //     ],
                        //     summary: {
                        //         Filledrows: that.Tablth,           // Change this dynamically based on your logic
                        //         remainingrows: 20-that.Tablth        // Change this dynamically based on your logic
                        //     }
                        // };
                        // var oModel =  new sap.ui.model.json.JSONModel({
                        //     tableData : that.Tablth
                        // });
                        // var oModel = new sap.ui.model.json.JSONModel(oData);
                        // that.byId("txt").setModel(oModel);
                        // var a = that.getView().byId("mytableCB")
                        // a.getItems()[0].getCells()[4].setVisible(false)
                        that.onIconHide();
                        that.onSaveData();



                    },
                    error: function (oData, error) {
                        MessageToast.show("error");
                    },
                });
            },
            // Based on Unique Id's Hide Delete Button
            onIconHide: function () {
                var oTable = this.byId("mytableCB");
                var aItems = oTable.getItems();
                var oEFilters = [];
                var oDummydata
                var oValue = that.oGModel.getProperty("/ClikedData");

                for (var i = 0; i < aItems.length; i++) {
                    var row = aItems[i];
                    var cells = row.getCells();
                    var eFilter = new sap.ui.model.Filter({
                        path: "CHAR_VALUE",
                        operator: sap.ui.model.FilterOperator.EQ,
                        value1: cells[2].getValue(),
                    });
                    oEFilters.push(eFilter);
                }

                eFilter = new sap.ui.model.Filter({
                    path: "CHAR_NAME",
                    operator: sap.ui.model.FilterOperator.EQ,
                    value1: oValue['CHAR_NAME']
                });
                oEFilters.push(eFilter);
                this.getOwnerComponent().getModel("BModel").read("/getUniqueItem", {
                    filters: oEFilters,
                    success: function (oData) {
                        oDummydata = oData.results
                        // Preprocess oDummydata to avoid redundant iterations
                        var dummyValues = oDummydata.map(function (item) {
                            return item.CHAR_VALUE;
                        });

                        // Iterate through each row in the table
                        for (var i = 0; i < aItems.length; i++) {
                            var row = aItems[i];
                            var cells = row.getCells();

                            // Set editable property for cells in the row
                            for (var k = 0; k < cells.length; k++) {
                                if (k === 2) {
                                    var cellValue = cells[2].getValue();
                                    if (oDummydata.length > 0 && dummyValues.includes(cellValue)) {
                                        cells[4].setEnabled(false);
                                        //   cells[4].setVisible(false);
                                    } else {
                                        cells[4].setEnabled(true);
                                    }
                                }
                            }
                        }

                    },
                    error: function (oData, error) {
                        MessageToast.show("error");
                    },
                });
            },
            onSaveData: function () {
                var oTable = this.byId("mytableCB");
                var aItems = oTable.getItems();

                // Iterate through each row in the table
                for (var i = 0; i < aItems.length; i++) {
                    var row = aItems[i];
                    var cells = row.getCells();
                    var isEmptyRow = true;

                    // Check if the row contains any data
                    for (var j = 0; j < cells.length - 1; j++) { // Iterate till cells.length
                        if (cells[j].getValue()) {
                            isEmptyRow = false;
                            break;
                        }
                    }

                    // Set editable property for cells based on row content
                    for (var k = 0; k < cells.length - 1; k++) { // Iterate till cells.length
                        // Set editable to false if the row is not empty
                        cells[k].setEditable(isEmptyRow);
                    }

                    // Control visibility of the delete icon based on row content
                    var oDeleteIcon = row.getCells()[4].getIcon(); // Assuming you have a method to get delete icon
                    if (oDeleteIcon) {
                        row.getCells()[4].setVisible(!isEmptyRow);
                    }
                }
            },

            // onTable:function(){
            //     var oTable = that.byId("mytableCB");

            //     // Get the items of the table
            //     var aItems = oTable.getItems();

            //     that.Stored = [];

            //     for (var i = 0; i < aItems.length; i++) {
            //         var oRow = aItems[i].getCells();
            //         var a = parseInt(oRow[0].getValue());
            //         var b = parseInt(oRow[1].getValue());

            //         // Ensure a and b are valid numbers
            //         if (!isNaN(a) && !isNaN(b) && a <= b) {
            //             for (var r = a; r <= b; r++) {
            //                 // Check if the value is already in the Stored array
            //                 if (that.Stored.indexOf(r) === -1) {
            //                     that.Stored.push(r);
            //                 }
            //             }
            //         }
            //     }
            //     that.oGModel.setProperty("/oTableData",that.Stored)
            // },

            // compareArrays: function() {
            //     var that = this;
            //     var oDeletedData = that.oGModel.getProperty("/oDeleDat");
            //     var oTableData = that.oGModel.getProperty("/oTableData");

            //     // Flag to track if a common element is found
            //     var commonElementFound = false;

            //     // Loop through the elements of the first array
            //     oDeletedData.forEach(function(number) {
            //         // Check if the current number exists in the second array
            //         if (oTableData.includes(number)) {
            //             // If found, set the flag and exit the loop
            //             commonElementFound = true;
            //             return false; // Exit the loop
            //         }
            //     });

            //     // Return true if a common element is found, false otherwise
            //     return commonElementFound;
            // },
            onDel: function () {
                var oDat = that.oGModel.getProperty("/ClikedData");
                //
                var oDeleteChar = that.oGModel.getProperty("/oDeleteChar")
                var oDeleteChar = that.multiDel;
                that.oDelStored = [];
                if (that.oDelFlag === true && that.byId("saveCB").getText() === "save" ||
                    that.oAllDelFlag === true && that.byId("saveCB").getText() === "Save") {
                    //  var oTotalTable = that.onTable();
                    for (var i = 0; i < oDeleteChar.length; i++) {
                        //  var oRow = aItems[i].getCells();
                        var a = oDeleteChar[0].RANGE_FROM;
                        var b = oDeleteChar[0].RANGE_TO;

                        // Ensure a and b are valid numbers
                        if (!isNaN(a) && !isNaN(b) && a <= b) {
                            for (var r = a; r <= b; r++) {
                                // Check if the value is already in the Stored array
                                if (that.oDelStored.indexOf(r) === -1) {
                                    that.oDelStored.push(r);
                                }
                            }
                        }

                    }
                    var oDel = that.oGModel.setProperty("/oDeleDat", that.oDelStored)

                    that.oDelFlag = false;
                    that.oAllDelFlag = false
                    if (oDeleteChar.length === 1) {
                        var sText = "Do you want to delete bucket:" + " " + (oDeleteChar[0].CHAR_VALUE)
                    }

                    // sap.m.MessageBox.warning(sText, {
                    //     title: "Delete",
                    //     actions: [sap.m.MessageBox.Action.YES, sap.m.MessageBox.Action.NO],
                    //     onClose: function (oAction) {
                    //        if (oAction === sap.m.MessageBox.Action.YES) {
                    sap.ui.core.BusyIndicator.show();
                    //   Make the service call for deletion
                    var oDelete = that.getOwnerComponent().getModel("BModel");
                    oDelete.callFunction("/modifyCharValBucket", {
                        method: "GET",
                        urlParameters: {
                            Flag: "D",
                            charValData: JSON.stringify(oDeleteChar)
                        },
                        success: function (data) {
                            that.byId("saveCB").setText("Save");
                            //   that.byId("saveCB").setEnabled(false);
                            // that.byId("cancel").setEnabled(false);
                            var a = that.byId("mytableCB")
                            a.removeSelections()
                            //   sap.m.MessageToast.show("Maintain sequence and Click on Save, until its not deleted...!");

                            //that.onAfterRendering();
                            that.onSave();
                            //   return false;
                            //   that.onSave();
                            //   that.onDropdownPress();
                        },
                        error: function (Error) {
                            sap.m.MessageToast.show("Bucket deleted failed...!");
                        }
                    });
                    //          }
                    //     }
                    // })
                }
            },

            onSave: function () {
                //  that.pressCount++ 

                var oDat = that.oGModel.getProperty("/ClikedData");
                // var CLASS_NUM = oDat.CLASS_NUM;
                var CHAR_NUM = oDat.CHAR_NUM;
                var CHAR_VALUE = oDat.CHAR_VALUE;
                var CHARVAL_NUM = oDat.CHARVAL_NUM
                // Get a reference to your table
                var oTab = this.getView().byId("mytableCB");
                that.oGModel.setProperty("/oTabdat1", [])
                var oData = {
                    rows: []
                };
                // Get all the items of the table
                var aItems = oTab.getItems();
                // Iterate through each item
                aItems.forEach(function (oItem) {
                    // Access the cells of the current item
                    var aCells = oItem.getCells();
                    if (aCells[0].getValue() === "") {
                        aCells[0].setValue("")
                    }
                    if (aCells[1].getValue() === "") {
                        aCells[1].setValue("")
                    }
                    if (aCells[3].getValue() === "") {
                        aCells[3].setValue("")
                    }
                    var row = {
                        // CLASS_NUM: CLASS_NUM,
                        // CHAR_VALUE: CHAR_VALUE,
                        CHAR_NUM: CHAR_NUM,
                        RANGE_FROM: parseInt(aCells[0].getValue()),
                        RANGE_TO: parseInt(aCells[1].getValue()),
                        CHAR_VALUE: aCells[2].getValue(),
                        MEDIAN: parseInt(aCells[3].getValue())
                    };
                    // Check if all required properties are not null before pushing
                    if (row.CHAR_VALUE !== "") {
                        oData.rows.push(row);
                    }

                });
                var oValidData = oData.rows
                for (var f = 0; f < oValidData.length; f++) {
                    if (isNaN(oValidData[f].MEDIAN)) {
                        sap.m.MessageToast.show("Median value must be filled");
                        return false;
                    }
                }

                // for (var f = 0; f < oValidData.length; f++){
                //     if(oValidData[f].MEDIAN === NaN){
                //         sap.m.MessageToast.show("Median value must be filled")
                //         return false
                //     }
                // }
                if (oValidData.length > 0) {
                    var oValidLength = oData.rows.length
                    var lowerLimit = oValidData[0].RANGE_FROM;
                    var upperLimit = oValidData[oValidLength - 1].RANGE_TO;
                    var oTable = that.byId("mytableCB");

                    // Get the items of the table
                    var aItems = oTable.getItems();

                    that.oAllData = [];
                    for (var i = 0; i < aItems.length; i++) {
                        var oRow = aItems[i].getCells();
                        var a = parseInt(oRow[0].getValue());
                        var b = parseInt(oRow[1].getValue());

                        // Ensure a and b are valid numbers
                        if (!isNaN(a) && !isNaN(b) && a <= b) {
                            for (var r = a; r <= b; r++) {
                                // Check if the value is already in the Stored array
                                //      if (that.oAllData.indexOf(r) === -1) {
                                that.oAllData.push(r);
                                //       }
                            }
                        }
                    }


                    that.StoredData = [];

                    for (var i = 0; i < oValidData.length; i++) {
                        //  var oRow = aItems[i].getCells();
                        var a = parseInt(oValidData[i].RANGE_FROM);
                        var b = parseInt(oValidData[i].RANGE_TO);

                        // Ensure a and b are valid numbers
                        if (!isNaN(a) && !isNaN(b) && a <= b) {
                            for (var r = a; r <= b; r++) {
                                // Check if the value is already in the Stored array
                                if (that.StoredData.indexOf(r) === -1) {
                                    that.StoredData.push(r);
                                }
                            }
                        }
                    }

                    // Initialize min and max with the values from the first object
                    var min = oValidData[0].RANGE_FROM;
                    var max = oValidData[0].RANGE_TO;

                    // Iterate through the array to find the minimum and maximum values
                    for (var i = 1; i < oValidData.length; i++) {
                        var obj = oValidData[i];
                        if (obj.RANGE_FROM < min) {
                            min = obj.RANGE_FROM;
                        }
                        if (obj.RANGE_TO > max) {
                            max = obj.RANGE_TO;
                        }
                    }

                    let missingNumbers = [];

                    // Iterate through the range and check if each number is present in the table cells
                    for (let num = min; num <= max; num++) {
                        if (!that.StoredData.includes(num)) {
                            missingNumbers.push(num);
                        }
                    }
                    // for (let num = lowerLimit; num <= upperLimit; num++) {
                    //     if (!that.StoredData.includes(num)) {
                    //         missingNumbers.push(num);
                    //     }
                    // }

                    // Check if any missing numbers were found
                    if (missingNumbers.length > 0) {
                        sap.m.MessageToast.show("The number sequence is missing,no changes are carried");
                    
                        return false;

                    }
                }

               

                if (that.oDelFlag === true && that.byId("saveCB").getText() === "Save" ||
                    that.oAllDelFlag === true && that.byId("saveCB").getText()) {
                    that.onDel();
                }
                else if (that.byId("saveCB").getText() === "Save") {
                    var oCModel = that.getOwnerComponent().getModel("BModel");
                    oCModel.callFunction("/modifyCharValBucket", {
                        method: "GET",
                        urlParameters: {
                            Flag: "C",
                            charValData: JSON.stringify(oValidData)
                        },
                        success: function (data) {
                            sap.m.MessageToast.show("Bucket created successully...!");
                            
                            that.onAfterRendering();
                        },
                        error: function (Error) {
                            sap.m.MessageToast.show("Bucket created failed...!");
                        }
                    });
                }
                else if (that.byId("saveCB").getText() === "Update") {
                    
                    // Function to validate median value
                    // function validateMedian(oData) {
                    //     let isValid = true;

                    //     oData.rows.forEach(row => {
                    //         const { RANGE_FROM, RANGE_TO, MEDIAN } = row;

                    //         // Check if MEDIAN is between RANGE_FROM and RANGE_TO
                    //         if (MEDIAN < RANGE_FROM || MEDIAN > RANGE_TO) {
                    //             isValid = false;
                    //          //   console.error(`Error: Median value ${MEDIAN} is out of the range (${RANGE_FROM} - ${RANGE_TO}) for CHAR_NUM ${row.CHAR_NUM}.`);
                    //         }
                    //     });

                    //     return isValid;
                    // }

                    // // Call the function to validate
                    // if (!validateMedian(oData)) {
                    //     sap.m.MessageToast.show("The median value must be within the range specified from 'upperlimit' to 'lowerlimit'.!");
                    //     return false
                    // } 
                   
                    var UpModel = that.getOwnerComponent().getModel("BModel");
                    UpModel.callFunction("/modifyCharValBucket", {
                        method: "GET",
                        urlParameters: {
                            Flag: "U",
                            charValData: JSON.stringify(oData.rows)
                        },
                        success: function (data) {
                            sap.m.MessageToast.show("Bucket updated successully...!");
                            that.byId("saveCB").setText("Save");
                            that.onAfterRendering();

                        },
                        error: function (Error) {
                            sap.m.MessageToast.show("Bucket updated failed...!");
                        }
                    });
                }

            },

            onPressDelete: function (oEvent) {
                //      that.byId("saveCB").setEnabled(true);
                that.oDelFlag = true
                var oTable = that.getView().byId("mytableCB");
                var oModel = oTable.getModel();
                var aItems = oTable.getItems();
                that.oCells = []
                for (var n = 0; n < aItems.length; n++) {
                    var oCell = aItems[n].getCells();
                    for (var t = 0; t < oCell.length; t++) {
                        var a = aItems[n].getCells()[3].getValue();
                        var b = aItems[n].getCells()[4].getEnabled();

                        var obj = { a: a, b: b };

                        that.oCells.push(obj);
                        break;
                    }
                }


                var oDat = that.oGModel.getProperty("/ClikedData");
                var oValue = that.oGModel.getProperty("/ClikedData");
                var oDel = [];
                var obj = {};
                //    obj.CLASS_NUM = oDat.CLASS_NUM;
                obj.CHAR_NUM = oDat.CHAR_NUM;
                obj.CHAR_VALUE = oDat.CHAR_VALUE;
                if (oEvent == undefined) {
                    oDel.push(obj);
                }
                else {
                    obj.RANGE_FROM = parseInt(oEvent.getSource().oParent.getCells()[0].getValue());
                    obj.RANGE_TO = parseInt(oEvent.getSource().oParent.getCells()[1].getValue());
                    obj.CHAR_VALUE = oEvent.getSource().oParent.getCells()[2].getValue();
                    obj.MEDIAN = parseInt(oEvent.getSource().oParent.getCells()[3].getValue());
                    oDel.push(obj);
                }
                that.multiDel.push(obj);
                var oDelete = oDel;

                var oDummydata
                var oForDeleteData = [];
                var oDeleteChar = [];
                var sFilters = [];

                for (var i = 0; i < oDelete.length; i++) {
                    var sFilter = new sap.ui.model.Filter({
                        path: "CHAR_VALUE",
                        operator: sap.ui.model.FilterOperator.EQ,
                        value1: oDelete[0].CHAR_VALUE,
                    });
                    sFilters.push(sFilter);
                }
                sFilter = new sap.ui.model.Filter({
                    path: "CHAR_NAME",
                    operator: sap.ui.model.FilterOperator.EQ,
                    value1: oValue['CHAR_NAME']
                });
                sFilters.push(sFilter);

                this.getOwnerComponent().getModel("BModel").read("/getUniqueItem", {
                    filters: sFilters,
                    success: function (oData) {
                        oDummydata = oData.results
                        for (var i = 0; i < oDelete.length; i++) {
                            var found = false;
                            for (var n = 0; n < oDummydata.length; n++) {
                                if (oDelete[i].CHAR_VALUE === oDummydata[n].CHAR_VALUE) {
                                    oForDeleteData.push(oDelete[i]);
                                    found = true;
                                    sap.m.MessageToast.show("Cant Delete this Char Value Bucket...!");
                                    return false;
                                    // break; // No need to continue checking once a match is found  
                                }
                            }
                            if (!found) {
                                oDeleteChar.push(oDelete[i]);
                            }
                        }

                        that.oGModel.setProperty("/oDeleteChar", oDeleteChar)

                        var oTable = that.getView().byId("mytableCB");
                        that.oTab = that.getView().byId("mytableCB")
                        var oModel = oTable.getModel();


                        var oItem = oEvent.getSource().getParent(); // Assuming the delete icon is inside a row

                        // Get the binding context of the row
                        var sPath = oItem.getBindingContext().getPath();

                        // Remove the data from the model's data
                        oModel.getProperty("/rows").splice(sPath.split("/").pop(), 1);

                        // Refresh the table to reflect the changes
                        oTable.getModel().refresh();
                        var oDat = oTable.getModel().getData().rows

                        var oTModel = new sap.ui.model.json.JSONModel({
                            rows: oDat
                        });

                        that.getView().byId("mytableCB").setModel(oTModel);

                        var aItems = oTable.getItems();

                        var bDeleteIconEnabled;
                        aItems.forEach(function (oItem) {
                            var aCells = oItem.getCells();
                            var oLastCell = aCells[aCells.length - 1];
                            for (var i = 0; i < that.oCells.length; i++) {
                                if (that.oCells[i].a === aCells[3].getValue()) {
                                    bDeleteIconEnabled = that.oCells[i].b
                                }
                            }

                            // Set the enabled state of the delete icon
                            oLastCell.setEnabled(bDeleteIconEnabled);
                        });


                        //    that.byId("saveCB").setEnabled(true);
                        that.onSaveData();


                    },
                    error: function (oData, error) {
                        MessageToast.show("error");
                    },
                });

            },


            onDelete: function (oEvent) {
                var that = this;
                //      that.byId("saveCB").setEnabled(true);
                //  that.byId("cancel").setEnabled(true);
                that.oAllDelFlag = true
                var oDat = that.oGModel.getProperty("/ClikedData");
                var CHAR_NUM = oDat.CHAR_NUM;
                var CHAR_VALUE = oDat.CHAR_VALUE;

                var oTab = this.getView().byId("mytableCB");
                that.oGModel.setProperty("/oTabdat1", []);

                var oData = {
                    rows: []
                };

                var aItems = oTab.getItems();
                that.deleteCount = 0;
                //  var sText = "Do you want to delete all buckets: ?";

                aItems.forEach(function (oItem) {
                    var aCells = oItem.getCells();

                    if (aCells[0].getValue() === "") {
                        aCells[0].setValue("");
                    }
                    if (aCells[1].getValue() === "") {
                        aCells[1].setValue("");
                    }
                    if (aCells[3].getValue() === "") {
                        aCells[3].setValue("");
                    }

                    var row = {
                        CHAR_NUM: CHAR_NUM,
                        RANGE_FROM: parseInt(aCells[0].getValue()),
                        RANGE_TO: parseInt(aCells[1].getValue()),
                        CHAR_VALUE: aCells[2].getValue(),
                        MEDIAN: parseInt(aCells[3].getValue())
                    };

                    if (row.CHAR_VALUE !== "") {
                        oData.rows.push(row);
                    }

                });
                var oDelete = oData.rows

                var oDummydata
                var oForDeleteData = [];
                var oDeleteChar = [];
                var oMFilters = [];
                for (var i = 0; i < oDelete.length; i++) {
                    var mFilter = new sap.ui.model.Filter({
                        path: "CHAR_VALUE",
                        operator: sap.ui.model.FilterOperator.EQ,
                        value1: oDelete[i].CHAR_VALUE,
                    });
                    oMFilters.push(mFilter);
                }
                this.getOwnerComponent().getModel("BModel").read("/getUniqueItem", {
                    filters: oMFilters,
                    success: function (oData) {
                        oDummydata = oData.results
                        for (var i = 0; i < oDelete.length; i++) {
                            var found = false;
                            for (var n = 0; n < oDummydata.length; n++) {
                                if (oDelete[i].CHAR_VALUE === oDummydata[n].CHAR_VALUE) {
                                    oForDeleteData.push(oDelete[i]);
                                    found = true;
                                    //sap.m.MessageToast.show("Cant Delete this Char Value Bucket...!");
                                    // return false;
                                    break; // No need to continue checking once a match is found  
                                }
                            }
                            if (!found) {
                                oDeleteChar.push(oDelete[i]);
                            }
                        }

                        var oTable = that.getView().byId("mytableCB");
                        var oModel = oTable.getModel();
                        var aItems = oTable.getItems();

                        var aPathsToRemove = [];

                        // Iterate through each item to check the state of the delete icon
                        aItems.forEach(function (oItem) {
                            // Get the cells of the current item
                            var aCells = oItem.getCells();

                            // Get the last cell (assuming the delete icon is in the last cell)
                            var oLastCell = aCells[aCells.length - 1]; // Adjust if needed based on your table structure

                            // Check if the delete icon is enabled (assuming you have a method like getEnabled())
                            var bDeleteIconEnabled = oLastCell.getEnabled(); // Adjust if needed based on your cell implementation

                            // If the delete icon is enabled for this row, add its path to the array
                            if (bDeleteIconEnabled) {
                                var sPath = oItem.getBindingContextPath();
                                aPathsToRemove.push(sPath);
                            }
                        });
                        // Iterate through the paths in reverse order to avoid index issues
                        for (var n = aPathsToRemove.length - 1; n >= 0; n--) {
                            oModel.getProperty("/rows").splice(aPathsToRemove[n].split("/").pop(), 1);
                        }

                        oModel.refresh();
                        var oModelData = oModel.getData().rows
                        var forDelete = [];
                        that.oDelt = [];
                        if (oModelData.length > 0) {
                            for (var p = 0; p < oDelete.length; p++) {
                                for (var m = 0; m < oModelData.length; m++) {
                                    if (oDelete[p].CHAR_VALUE === oModelData[m].CHAR_VALUE) {
                                        forDelete.push(oDelete[p])
                                    } else {
                                        that.multiDel.push(oDelete[p])
                                    }
                                }
                            }
                        }
                        else {
                            that.multiDel = oDelete
                        }

                        if (oModelData.length >= 1) {
                            // Fill up to 10 rows if the data exists but is insufficient

                            while (oModelData.length < 10) {
                                oModelData.push({
                                    column1: "",
                                    column2: "",
                                    column3: "",
                                    column4: "",

                                });
                            }

                        } else {
                            //  that.byId("idCreateCB").setEnabled(true);
                            var oTabModel = new sap.ui.model.json.JSONModel({
                                rows: oModelData
                            });
                        }
                        var oTabModel = new sap.ui.model.json.JSONModel({
                            rows: oModelData
                        });

                        that.getView().byId("mytableCB").setModel(oTabModel);
                        // After refreshing the table model
                        var oTable = that.getView().byId("mytableCB");
                        var oModel = oTable.getModel();
                        var aItems = oTable.getItems();

                        // Iterate through each item to set the state of the delete icon
                        aItems.forEach(function (oItem) {
                            // Get the cells of the current item
                            var aCells = oItem.getCells();

                            // Get the last cell (assuming the delete icon is in the last cell)
                            var oLastCell = aCells[aCells.length - 1]; // Adjust if needed based on your table structure

                            // Determine if the delete icon should be enabled for this row based on your conditions
                            var bDeleteIconEnabled = false // Your condition to determine if the delete icon should be enabled

                            // Set the enabled property of the delete icon
                            oLastCell.setEnabled(bDeleteIconEnabled);
                        });

                        // Refresh the table to reflect the changes
                        oTable.getModel().refresh();


                        //   oTable.getModel().refresh();

                        //  oTable.getItems()[0].getCells()[0].setEnabled(true)
                    },
                    error: function (oData, error) {
                        MessageToast.show("error");
                    },
                });
            },

            // onMedianChange: function (oEvent) {

            //     var oSelectedItem = oEvent.getSource().getParent();
            //     var oInput = oEvent.getSource();
                
            //     // Parse values from the table row cells
            //     var iCol1Value1 = parseInt(oSelectedItem.getCells()[0].getValue()); // RANGE_FROM
            //     var iCol1Value2 = parseInt(oSelectedItem.getCells()[1].getValue()); // RANGE_TO
            //     var iCol1Value3 = parseInt(oSelectedItem.getCells()[3].getValue()); // MEDIAN
            
            //     // Validate that the median value is between the range
            //     if (isNaN(iCol1Value1) || isNaN(iCol1Value2) || isNaN(iCol1Value3)) {
            //         sap.m.MessageToast.show("Please enter valid numeric values.");
            //         oSelectedItem.getCells()[3].setValue(""); // Reset median input field
            //         return false;
            //     }
            
            //     if (iCol1Value3 < iCol1Value1 || iCol1Value3 > iCol1Value2) {
            //         sap.m.MessageToast.show("The median value must be within the range specified from 'lowerlimit' to 'upperlimit'.");
            //         oSelectedItem.getCells()[3].setValue(""); // Reset median input field
            //         return false;
            //     }
            
            //     // If validation passes
            //     // sap.m.MessageToast.show("Median value is valid.");
            //     return true;
            // },

            onInputChange: function (oEvent) {
                //  that.byId("saveCB").setEnabled(true)
                var oValue = that.oGModel.getProperty("/ClikedData");
                var oFilter = oValue['CHAR_NUM'];
                var oTable = this.byId("mytableCB");
                var oSelectedItem = oEvent.getSource().getParent();
                var oInput = oEvent.getSource();
                oInput.setValueState(sap.ui.core.ValueState.None)
                oInput.setValueStateText("");
                var iCol1Value = parseInt(oSelectedItem.getCells()[0].getValue(), 10);
                var iCol2Value = parseInt(oSelectedItem.getCells()[1].getValue(), 10);
                var numberPattern = /^-?\d+$/;

                // Validate if both values are numbers
                if (isNaN(iCol1Value) || isNaN(iCol2Value)) {
                    sap.m.MessageToast.show("Enter only numeric values!");
                    oInput.setValue("");
                    oSelectedItem.getCells()[0].setValue("");
                    oSelectedItem.getCells()[2].setValue("");
                    return false;
                }

                // Check if the first column value is less than the second column value
                if (iCol1Value >= iCol2Value) {
                    sap.m.MessageToast.show("Lower limit value must be lesser than Upper limit value !");
                    oInput.setValue("");
                    oSelectedItem.getCells()[0].setValue("");
                    oSelectedItem.getCells()[2].setValue("");
                    return false;
                }

                var oCurrentRangevalues = [];
                if (oTable.getItems().length > 0) {
                    for (var i = 0; i < oTable.getItems().length; i++) {
                        var c1 = parseInt(oTable.getItems()[i].getCells()[0].getValue())
                        var c2 = parseInt(oTable.getItems()[i].getCells()[1].getValue())
                        for (var K = c1; K <= c2; K++) {
                            oCurrentRangevalues.push(K);
                        }
                    }
                }
                that.oInpValues = oCurrentRangevalues;

                var iSum = iCol1Value + "-" + iCol2Value;

                // Function to find duplicates in an array
                function findDuplicates(oCurrentRangevalues) {
                    var counts = {};
                    var duplicates = [];

                    // Count occurrences of each element in the array
                    oCurrentRangevalues.forEach(function (element) {
                        counts[element] = (counts[element] || 0) + 1;
                    });

                    // Check for elements with counts greater than 1 (indicating duplicates)
                    for (var key in counts) {
                        if (counts[key] > 1) {
                            duplicates.push(parseInt(key));
                        }
                    }

                    return duplicates;
                }

                // Find duplicates in the array
                var duplicateValues = findDuplicates(oCurrentRangevalues);

                // If duplicates are found, show error message
                if (duplicateValues.length > 0) {
                    sap.m.MessageToast.show("Entered IDs already exist. Please select unique IDs!");
                    oInput.setValue(""); // Clear the input
                    oSelectedItem.getCells()[0].setValue("");
                    oSelectedItem.getCells()[2].setValue("");
                    return false;
                } else {
                    oSelectedItem.getCells()[2].setValue(iSum);
                }
            },

            onMedianChange: function (oEvent) {

                //  that.byId("cancel").setEnabled(true);
                var oValue = that.oGModel.getProperty("/ClikedData");
                var oTable = this.byId("mytableCB");
                var oSelectedItem = oEvent.getSource().getParent();
                var oInput = oEvent.getSource();
                var iCol1Value1 = parseInt(oSelectedItem.getCells()[0].getValue(), 10);
                var iCol1Value2 = parseInt(oSelectedItem.getCells()[1].getValue(), 10);
                var iCol1Value3 = parseInt(oSelectedItem.getCells()[3].getValue(), 10);
                var check = [];
                for (var i = iCol1Value1; i <= iCol1Value2; i++) {
                    check.push(i);
                }

                if (!check.includes(iCol1Value3)) {
                    sap.m.MessageToast.show("The median value must be within the range specified from 'upperlimit' to 'lowerlimit'.!");
                 //   that.byId("saveCB").setEnabled(false);
                    oSelectedItem.getCells()[3].setValue("");
                    return false
                }
            },
            

            // onMedianChange: function (oEvent) {

            //     //  that.byId("cancel").setEnabled(true);
            //     var oValue = that.oGModel.getProperty("/ClikedData");
            //     var oTable = this.byId("mytableCB");
            //     var oSelectedItem = oEvent.getSource().getParent();
            //     var oInput = oEvent.getSource();
            //     var iCol1Value1 = parseInt(oSelectedItem.getCells()[0].getValue());
            //     var iCol1Value2 = parseInt(oSelectedItem.getCells()[1].getValue());
            //     var iCol1Value3 = parseInt(oSelectedItem.getCells()[3].getValue());
            //     var check = [];
            //     for (var i = iCol1Value1; i <= iCol1Value2; i++) {
            //         check.push(i);
            //     }

            //     if (!check.includes(iCol1Value3)) {
            //         sap.m.MessageToast.show("The median value must be within the range specified from 'upperlimit' to 'lowerlimit'.!");
            //         //   that.byId("saveCB").setEnabled(false);
            //         oSelectedItem.getCells()[3].setValue("");
            //         return false
            //     }
              
            // },

            // onInputChange: function (oEvent) {
            //     //  that.byId("saveCB").setEnabled(true)
            //     var oValue = that.oGModel.getProperty("/ClikedData");
            //     var oFilter = oValue['CHAR_NUM'];
            //     var oTable = this.byId("mytableCB");
            //     var oSelectedItem = oEvent.getSource().getParent();
            //     var oInput = oEvent.getSource();
            //     oInput.setValueState(sap.ui.core.ValueState.None)
            //     oInput.setValueStateText("");
            //     var iCol1Value = parseInt(oSelectedItem.getCells()[0].getValue(), 10);
            //     var iCol2Value = parseInt(oSelectedItem.getCells()[1].getValue(), 10);
            //     var numberPattern = /^-?\d+$/;

            //     // Validate if both values are numbers
            //     if (isNaN(iCol1Value) || isNaN(iCol2Value)) {
            //         sap.m.MessageToast.show("Enter only numeric values!");
            //         oInput.setValue("");
            //         oSelectedItem.getCells()[0].setValue("");
            //         oSelectedItem.getCells()[2].setValue("");
            //         return false;
            //     }

            //     // Check if the first column value is less than the second column value
            //     if (iCol1Value >= iCol2Value) {
            //         sap.m.MessageToast.show("Lower limit value must be lesser than Upper limit value !");
            //         oInput.setValue("");
            //         oSelectedItem.getCells()[0].setValue("");
            //         oSelectedItem.getCells()[2].setValue("");
            //         return false;
            //     }

            //     var oCurrentRangevalues = [];
            //     if (oTable.getItems().length > 0) {
            //         for (var i = 0; i < oTable.getItems().length; i++) {
            //             var c1 = parseInt(oTable.getItems()[i].getCells()[0].getValue())
            //             var c2 = parseInt(oTable.getItems()[i].getCells()[1].getValue())
            //             for (var K = c1; K <= c2; K++) {
            //                 oCurrentRangevalues.push(K);
            //             }
            //         }
            //     }
            //     that.oInpValues = oCurrentRangevalues;

            //  //   var iSum = iCol1Value + "-" + iCol2Value;
            //  var iSum = oSelectedItem.getCells()[0].getValue() + "-" + iCol2Value

            //     // Function to find duplicates in an array
            //     function findDuplicates(oCurrentRangevalues) {
            //         var counts = {};
            //         var duplicates = [];

            //         // Count occurrences of each element in the array
            //         oCurrentRangevalues.forEach(function (element) {
            //             counts[element] = (counts[element] || 0) + 1;
            //         });

            //         // Check for elements with counts greater than 1 (indicating duplicates)
            //         for (var key in counts) {
            //             if (counts[key] > 1) {
            //                 duplicates.push(parseInt(key));
            //             }
            //         }

            //         return duplicates;
            //     }

            //     // Find duplicates in the array
            //     var duplicateValues = findDuplicates(oCurrentRangevalues);

            //     // If duplicates are found, show error message
            //     if (duplicateValues.length > 0) {
            //         sap.m.MessageToast.show("Entered IDs already exist. Please select unique IDs!");
            //         oInput.setValue(""); // Clear the input
            //         oSelectedItem.getCells()[0].setValue("");
            //         oSelectedItem.getCells()[2].setValue("");
            //         return false;
            //     } else {
            //         oSelectedItem.getCells()[2].setValue(iSum);
            //     }
            // },


            // onInputChange: function (oEvent) {
            //     // that.byId("saveCB").setEnabled(true)
            //     var oValue = that.oGModel.getProperty("/ClikedData");
            //     var oFilter = oValue['CHAR_NUM'];
            //     var oTable = this.byId("mytableCB");
            //     var oSelectedItem = oEvent.getSource().getParent();
            //     var oInput = oEvent.getSource();
            //     oInput.setValueState(sap.ui.core.ValueState.None);
            //     oInput.setValueStateText("");

            //     // Use parseInt to handle decimal values
            //     var iCol1Value = parseInt(oSelectedItem.getCells()[0].getValue());
            //     var iCol2Value = parseInt(oSelectedItem.getCells()[1].getValue());
            //     var numberPattern = /^-?\d+(\.\d+)?$/;

            //     // Validate if both values are numbers
            //     if (isNaN(iCol1Value) || isNaN(iCol2Value)) {
            //         sap.m.MessageToast.show("Enter only numeric values!");
            //         oInput.setValue("");
            //         oSelectedItem.getCells()[0].setValue("");
            //         oSelectedItem.getCells()[2].setValue("");
            //         return false;
            //     }

            //     // Check if the first column value is less than the second column value
            //     if (iCol1Value >= iCol2Value) {
            //         sap.m.MessageToast.show("Lower limit value must be lesser than Upper limit value!");
            //         oInput.setValue("");
            //         oSelectedItem.getCells()[0].setValue("");
            //         oSelectedItem.getCells()[2].setValue("");
            //         return false;
            //     }

            //     var oCurrentRangevalues = [];
            //     if (oTable.getItems().length > 0) {
            //         for (var i = 0; i < oTable.getItems().length; i++) {
            //             var c1 = parseInt(oTable.getItems()[i].getCells()[0].getValue());
            //             var c2 = parseInt(oTable.getItems()[i].getCells()[1].getValue());

            //             for (var K = c1; K <= c2; K += 0.1) {
            //                 oCurrentRangevalues.push(parseInt(K.toFixed(1))); // Ensure proper floating-point precision
            //             }
            //         }
            //     }

            //     that.oInpValues = oCurrentRangevalues;

            //     var iSum = iCol1Value + "-" + iCol2Value;

            //     // Function to find duplicates in an array
            //     function findDuplicates(oCurrentRangevalues) {
            //         var counts = {};
            //         var duplicates = [];

            //         // Count occurrences of each element in the array
            //         oCurrentRangevalues.forEach(function (element) {
            //             counts[element] = (counts[element] || 0) + 1;
            //         });

            //         // Check for elements with counts greater than 1 (indicating duplicates)
            //         for (var key in counts) {
            //             if (counts[key] > 1) {
            //                 duplicates.push(parseInt(key));
            //             }
            //         }

            //         return duplicates;
            //     }

            //     // Find duplicates in the array
            //     var duplicateValues = findDuplicates(oCurrentRangevalues);

            //     // If duplicates are found, show error message
            //     if (duplicateValues.length > 0) {
            //         sap.m.MessageToast.show("Entered IDs already exist. Please select unique IDs!");
            //         oInput.setValue(""); // Clear the input
            //         oSelectedItem.getCells()[0].setValue("");
            //         oSelectedItem.getCells()[2].setValue("");
            //         return false;
            //     } else {
            //         oSelectedItem.getCells()[2].setValue(iSum);
            //     }
            // },



            onEdit: function () {

                that.oAllDelFlag = false
                if (that.pressCount > 0) {
                    that.onAfterRendering();
                    that.pressCount = 0;
                    that.byId("saveCB").setText("Save")
                    //      that.byId("saveCB").setEnabled(false);
                    return false
                }
                that.byId("saveCB").setText("Update");
                var oTable = this.byId("mytableCB");
                var aItems = oTable.getItems();
                var oEFilters = [];
                var oDummydata
                var oForDeleteData = [];
                var oDeleteChar = [];

                // for (var i = 0; i < aItems.length; i++) {
                //     var row = aItems[i];
                //     var cells = row.getCells();
                //     var eFilter = new sap.ui.model.Filter({
                //         path: "CHAR_VALUE",
                //         operator: sap.ui.model.FilterOperator.EQ,
                //         value1: cells[2].getValue(),
                //     });
                //     oEFilters.push(eFilter);
                // }
                var oValue = that.oGModel.getProperty("/ClikedData");

                for (var i = 0; i < aItems.length; i++) {
                    var row = aItems[i];
                    var cells = row.getCells();
                    var eFilter = new sap.ui.model.Filter({
                        path: "CHAR_VALUE",
                        operator: sap.ui.model.FilterOperator.EQ,
                        value1: cells[2].getValue(),
                    });
                    oEFilters.push(eFilter);
                }

                eFilter = new sap.ui.model.Filter({
                    path: "CHAR_NAME",
                    operator: sap.ui.model.FilterOperator.EQ,
                    value1: oValue['CHAR_NAME']
                });
                oEFilters.push(eFilter);

                this.getOwnerComponent().getModel("BModel").read("/getUniqueItem", {
                    filters: oEFilters,
                    success: function (oData) {
                        oDummydata = oData.results
                        // Preprocess oDummydata to avoid redundant iterations
                        var dummyValues = oDummydata.map(function (item) {
                            return item.CHAR_VALUE;
                        });

                        // Iterate through each row in the table
                        for (var i = 0; i < aItems.length; i++) {
                            var row = aItems[i];
                            var cells = row.getCells();

                            // Set editable property for cells in the row
                            for (var k = 0; k < cells.length; k++) {
                                if (k === 2) {
                                    var cellValue = cells[2].getValue();
                                    if (oDummydata.length > 0 && dummyValues.includes(cellValue)) {
                                        cells[2].setEditable(false);
                                      //  cells[3].setEditable(false);
                                    } else {
                                        cells[2].setEditable(true);
                                      //  cells[3].setEditable(true);
                                    }
                                }
                            }

                        }
                        //      that.byId("saveCB").setEnabled(true);
                        that.checkEditTable();
                        if (that.pressCount === 0) {
                            that.pressCount++
                        }
                    },
                    error: function (oData, error) {
                        MessageToast.show("error");
                    },

                });


            },

            checkEditTable: function () {
                var oTable = that.byId("mytableCB");

                // Get the items of the table
                var aItems = oTable.getItems();

                // Flag to check if any row is empty
                var isEmpty = false;

                // Iterate through the items and check if any row is empty
                for (var i = 0; i < aItems.length; i++) {
                    var oRow = aItems[i].getCells();
                    var isRowEmpty = true;

                    // Check if the row has any content
                    for (var n = 0; n < oRow.length - 1; n++) {
                        if (oRow[n].getValue().trim() !== "") {
                            isRowEmpty = false;
                            break; // Exit the loop if a non-empty cell is found
                        }
                    }

                    // If the row is empty, set all cells in the row to non-editable
                    if (isRowEmpty) {
                        for (var m = 0; m < oRow.length - 1; m++) {
                            oRow[m].setEditable(false);
                        }
                        isEmpty = true;
                    }
                }

                // If the table is not empty, return true
                return true;
            },

            onDropdownPress: function (oEvent) {
                //   that.onAfterRendering();
                that.oDecr = false
                var oButton = oEvent.getSource();
                var oTable = that.byId("mytableCB");
                var oData1 = that.oGModel.getProperty("/ofilterData");
                var oFilteredData = [];

                for (var i = 0; i < oData1.length; i++) {
                    // Check if the row has any content
                    if (oData1[i].RANGE_FROM !== "" || oData1[i].RANGE_TO !== "" ||
                        oData1[i].CHAR_VALUE !== "" || oData1[i].MEDIAN !== "") {
                        oFilteredData.push(oData1[i]);
                    }
                }

                var oInputValue = oTable.getItems().length;

                // Create a Popover to display dropdown items
                if (!this._oPopover) {
                    // Create the input field
                    var oInput = new sap.m.Input({
                        id: "oInd",
                        type: sap.m.InputType.Number,
                        value: 0,
                        width: "2rem"
                    });

                    this._oPopover = new sap.m.Popover({
                        placement: sap.m.PlacementType.Bottom,
                        showHeader: false,
                        contentWidth: "auto", // Adjust the width as needed
                        content: [
                            // Custom content goes here
                            new sap.m.HBox({
                                alignItems: "Center",
                                items: [
                                    new sap.m.Button({
                                        tooltip: "Count Decrement",
                                        text: "-",
                                        press: this.onDecrementPress.bind(this, oInput)
                                    }),
                                    oInput,
                                    new sap.m.Button({
                                        tooltip: "Count Increment",
                                        text: "+",
                                        press: this.onIncrementPress.bind(this, oInput)
                                    }),
                                    new sap.m.Button({
                                        text: "ok",
                                        press: this.onOk.bind(this, oInput)

                                    }),
                                    new sap.m.Button({
                                        text: "Cancel",
                                        press: this.onCancel.bind(this)
                                    })
                                ]
                            })
                        ]
                    });
                    oInput.setValue("");
                    this._oPopover.addStyleClass("custom-popover");
                }

                // else {
                //     // Update the value of the existing input field
                //     var oInput = this._oPopover.getContent()[0].getItems()[1]; // Get the input field from the popover content
                //     if (oInput) {
                //         oInput.setValue(oFilteredData.length);
                //     }
                // }

                // Open the popover
                this._oPopover.openBy(oButton);
            },
            onCancel: function () {
                that.oDecr = false
                that.onAfterRendering();
                sap.ui.getCore().byId("oInd").setValue("");
            },

            checkTable: function () {
                // Calling table by TableId
                var oTable = that.byId("mytableCB");

                // Get the items of the table
                var aItems = oTable.getItems();

                // Flag to check if any row is empty
                var isEmpty = false;

                // Iterate through the items and check if any row is empty
                for (var i = 0; i < aItems.length; i++) {
                    var oRow = aItems[i].getCells();
                    for (var n = 0; n < oRow.length - 1; n++) {
                        // Check if the row has any content
                        if (oRow[n].getValue() == "" || oRow[n].getValue() == "" ||
                            oRow[n].getValue() == "" || oRow[n].getValue() == "") {
                            isEmpty = true;
                            break; // Exit the loop if an empty row is found
                        }
                    }
                }

                // If any row is empty, display a message and return false
                if (isEmpty) {
                    sap.ui.getCore().byId("oInd").setValue("");
                    sap.m.MessageToast.show("Please fill empty rows before adding additional columns.");
                    return false;
                }
                // If the table is not empty, return true
                return true;
            },
            onIncrementPress: function (oInput) {
                that.oDecr = false
                var oTable = that.byId("mytableCB")
                var oData = oTable.getItems();
                var aIputValue = sap.ui.getCore().byId("oInd").getValue()
                // if (oData.length === parseInt(oInput.getValue())) {
                //     var nValue = parseInt(oInput.getValue())
                //     // oInput.setValue(nValue - 1)
                //     oInput.setValue(oData.length)
                //   //  MessageToast.show("Cant decrement less than table data rows")
                // }
                //   else {
                var nValue = parseInt(oInput.getValue())
                oInput.setValue(nValue + 1)
                //   }
            },
            onTable: function () {
                var oTable = that.byId("mytableCB");
                var oItems = oTable.getItems();
                var contentLength = 0;

                oItems.forEach(function (oItem) {
                    var aCells = oItem.getCells();
                    // Exclude the last cell which contains the delete icon
                    for (var i = 0; i < aCells.length - 1; i++) {
                        if (aCells[i].getValue() !== "") { // Adjust this condition based on your data
                            contentLength++;
                            break; // Break the loop once content is found in a row
                        }
                    }
                });
                that.Tablth = contentLength

                //   console.log("Content Length: " + contentLength);

            },
            // Event handler for increment button press
            onOk: function (oInput) {
                //    that.onAfterRendering();
                // if (that.oDecr === true) {
                //     // If that.oDecr is true, do nothing
                // } else {
                // If that.oDecr is not true, execute the checkTable() function
                var isTableValid = that.checkTable();
                // If the table is not valid (has empty rows), return without performing further actions
                if (!isTableValid) {
                    return;
                    //        }
                }

                that.onTable();
                that.Tablth;
                var oTable = that.byId("mytableCB");
                var oData1 = that.oGModel.getProperty("/ofilterData");
                // var nValue = parseInt(oInput.getValue()) || 0;
                // oInput.setValue((nValue + 1).toString());
                var oTableModel = this.getView().byId("mytableCB").getModel();
                var oTableData = oTableModel.getProperty("/rows");
                //   var oTableData = [...]; // Your array of objects

                var filteredData = oTableData.filter(function (item) {
                    return item.CHAR_VALUE !== "";
                    // Define your conditions here
                    // return item.CHAR_VALUE !== "" && item.CHAR_NAME !== ""; // Adjust conditions as needed
                });


                var oTab = that.byId("mytableCB")
                var nValue = parseInt(oInput.getValue());
                var oTabLength = oTable.getItems().length;
                if (oTabLength > 20) {
                    oInput.setValue(nValue)
                    sap.m.MessageToast.show("Exceeds the maximum limit of 20 rows")
                    //  sap.m.MessageToast.show("Maximum row limit (20 rows).");
                    return false
                }
                //  var nValue = parseInt(oInput.getValue());
                var oTabinputlength = that.Tablth + nValue
                if (that.Tablth < 20) {
                    if (oTabinputlength > 20) {
                        oInput.setValue(nValue)
                        sap.m.MessageToast.show("Exceeds the maximum limit of 20 rows");
                        return false
                    }
                    //   var nValue = parseInt(oInput.getValue()) || 0;
                    var oTablength = oTable.getBinding("items").getLength();
                    // var oAddcolumns = nValue - oTablength
                    var oAddcolumns = nValue
                    //   oInput.setValue((oData1.length + oAddcolumns).toString());
                    //  oInput.setValue((oData1.length + 1).toString());
                    if (that.Tablth > 0) {
                        that.byId("idCreateCB").setEnabled(false)
                        oTableModel.setProperty("/rows", filteredData);
                        that.oTab = filteredData
                        for (var c = 0; c < oAddcolumns; c++) {
                            that.oTab.push({
                                RANGE_FROM: "",
                                RANGE_TO: "",
                                CHAR_VALUE: "",
                                MEDIAN: ""
                                // Add more columns as needed
                            });
                        }
                    } else {
                        for (var i = 0; i <= 10; i++) {
                            that.oTab.push({
                                RANGE_FROM: "",
                                RANGE_TO: "",
                                CHAR_VALUE: "",
                                MEDIAN: ""
                                // Add more columns as needed
                            });
                        }
                    }
                } else {
                    sap.m.MessageToast.show("Exceeds the maximum limit of 20 rows.");
                    return
                }

                oTableModel.setProperty("/rows", that.oTab);
                that.oDecr === false
            },

            onDecrementPress: function (oInput, oTable) {
                that.oDecr = true
                // Decrement the table items count
                var oTable = that.byId("mytableCB")
                var oData = oTable.getItems();

                // if (oData.length === parseInt(oInput.getValue())) {
                //     var nValue = parseInt(oInput.getValue())
                //     // oInput.setValue(nValue - 1)
                //     oInput.setValue(oData.length)
                //     MessageToast.show("Cant decrement less than table data rows")
                // }
                //   else {
                var nValue = parseInt(oInput.getValue())
                oInput.setValue(nValue - 1)
                if (oInput.getValue() < 0 || oInput.getValue() === "") {
                    oInput.setValue("")
                    sap.m.MessageToast.show("Cant Decrement");
                    return false
                }
                //   }

            },
            onReject: function () {
                that.oAllDelFlag = false
                that.oDecr = false
                that.byId("saveCB").setText("Save");
                //     that.byId("saveCB").setEnabled(false);
                //  that.byId("cancel").setEnabled(false);

                that.onAfterRendering();
                // that.onSaveData();

            },

            Newfunc: function () {
                that.oAllRangevalues = [];
                that.oCurrentRangevalues = []
                var data = that.oGModel.getProperty("/ClikedData")

                var oModel = new sap.ui.model.json.JSONModel();
                // Set the data to the model
                oModel.setData(data);

                // Set the model to the view
                this.getView().setModel(oModel);
            },
            onClose: function () {
                that.byId("container-vcpapp.vcpappcharvaluebucket---Details--fcl-separator-begin").setVisible(false);
                var oSplitter = this.getView().byId("splitter");
                var oFirstContentArea = oSplitter.getContentAreas()[0];
                // var oSecondContentArea = oSplitter.getContentAreas()[1];
                oFirstContentArea.setLayoutData(new sap.ui.layout.SplitterLayoutData({ size: "100%" }));
            },
            // onInputChange: function (oEvent) {
            //     var oValue = that.oGModel.getProperty("/ClikedData");
            //     var oFilter = oValue['CHAR_NUM'];
            //     var oTable = this.byId("mytableCB");
            //     var oSelectedItem = oEvent.getSource().getParent();
            //     var oInput = oEvent.getSource();
            //     oInput.setValueState(sap.ui.core.ValueState.None)
            //     oInput.setValueStateText("");
            //     var iCol1Value = parseInt(oSelectedItem.getCells()[0].getValue(), 10);
            //     var iCol2Value = parseInt(oSelectedItem.getCells()[1].getValue(), 10);
            //     var numberPattern = /^-?\d+$/;

            //     // Validate if both values are numbers
            //     if (isNaN(iCol1Value) || isNaN(iCol2Value)) {
            //         sap.m.MessageToast.show("Enter only numeric values!");
            //         oInput.setValue("");
            //         oSelectedItem.getCells()[0].setValue("");
            //         oSelectedItem.getCells()[2].setValue("");
            //         return false;
            //     }

            //     // Check if the first column value is less than the second column value
            //     if (iCol1Value >= iCol2Value) {
            //         sap.m.MessageToast.show("Lower limit value must be lesser than Upper limit value !");
            //         oInput.setValue("");
            //         oSelectedItem.getCells()[0].setValue("");
            //         oSelectedItem.getCells()[2].setValue("");
            //         return false;
            //     }

            //     var oCurrentRangevalues = [];
            //     if (oTable.getItems().length > 0) {
            //         for (var i = 0; i < oTable.getItems().length; i++) {
            //             var c1 = parseInt(oTable.getItems()[i].getCells()[0].getValue())
            //             var c2 = parseInt(oTable.getItems()[i].getCells()[1].getValue())
            //             for (var K = c1; K <= c2; K++) {
            //                 oCurrentRangevalues.push(K);
            //             }
            //         }
            //     }
            //     that.oInpValues = oCurrentRangevalues;

            //     var iSum = iCol1Value + "-" + iCol2Value;

            //     // Function to find duplicates in an array
            //     function findDuplicates(oCurrentRangevalues) {
            //         var counts = {};
            //         var duplicates = [];

            //         // Count occurrences of each element in the array
            //         oCurrentRangevalues.forEach(function (element) {
            //             counts[element] = (counts[element] || 0) + 1;
            //         });

            //         // Check for elements with counts greater than 1 (indicating duplicates)
            //         for (var key in counts) {
            //             if (counts[key] > 1) {
            //                 duplicates.push(parseInt(key));
            //             }
            //         }

            //         return duplicates;
            //     }

            //     // Find duplicates in the array
            //     var duplicateValues = findDuplicates(oCurrentRangevalues);

            //     // If duplicates are found, show error message
            //     if (duplicateValues.length > 0) {
            //         sap.m.MessageToast.show("Entered IDs already exist. Please select unique IDs!");
            //         oInput.setValue(""); // Clear the input
            //         oSelectedItem.getCells()[0].setValue("");
            //         oSelectedItem.getCells()[2].setValue("");
            //         return false;
            //     } else {
            //         oSelectedItem.getCells()[2].setValue(iSum);
            //     }
            // },

            // onMedianChange: function (oEvent) {
            //     var oValue = that.oGModel.getProperty("/ClikedData");
            //     var oTable = this.byId("mytableCB");
            //     var oSelectedItem = oEvent.getSource().getParent();
            //     var oInput = oEvent.getSource();
            //     var iCol1Value1 = parseInt(oSelectedItem.getCells()[0].getValue(), 10);
            //     var iCol1Value2 = parseInt(oSelectedItem.getCells()[1].getValue(), 10);
            //     var iCol1Value3 = parseInt(oSelectedItem.getCells()[3].getValue(), 10);
            //     var check = [];
            //     for (var i = iCol1Value1; i <= iCol1Value2; i++) {
            //         check.push(i);

            //     }

            //     if (!check.includes(iCol1Value3)) {
            //         sap.m.MessageToast.show("The median value must be within the range specified from 'upperlimit' to 'lowerlimit'.!");
            //         oSelectedItem.getCells()[3].setValue("");
            //     }

            // },

            handleClose1: function () {
                var sNextLayout = this.oModel.getProperty("/actionButtonsInfo/midColumn/closeColumn");
                this.oRouter.navTo("ItemMaster", { layout: sNextLayout });
            },

            // authentication 
            getEnable: function () {
                var oModel = this.getOwnerComponent().getModel("BModel");
                var vUser = this.getUser();
                var oEntry = {
                    USERDATA: []
                };
                let oParamVals = {
                    USEREMAIL: vUser
                };
                oEntry.USERDATA.push(oParamVals);
                oModel.callFunction("/genUserAppVisibility", {
                    method: "GET",
                    urlParameters: {
                        FLAG: 'G',
                        USERDATA: JSON.stringify(oEntry.USERDATA)
                    },
                    success: function (oData) {
                        aResults = oData.results;
                        if (aResults.length > 0) {
                            var isUserLoggedIn = true;
                        }
                        if (isUserLoggedIn) {
                            if (aResults[0].CREATE_CHK == "disabled") {
                                that.byId("idadd").setEnabled(false);
                            }
                        }
                        else {
                            that.byId("idadd").setEnabled(false);
                        }
                    },
                    error: function (oData, error) {
                        MessageToast.show("error");
                    },
                });
            },


            /**
             * Called when something is entered into the search field.
             * @param {object} oEvent -the event information.
             */
            onCharSearch: function (oEvent) {
                var sQuery = "",
                    oFilters = [];
                if (oEvent) {
                    sQuery =
                        oEvent.getParameter("value") || oEvent.getParameter("newValue");
                }
                if (sQuery !== "") {
                    oFilters.push(
                        new Filter({
                            filters: [
                                new Filter("CHAR_NAME", FilterOperator.Contains, sQuery),
                                new Filter("CHAR_VALUE", FilterOperator.Contains, sQuery)
                            ],
                            and: false,
                        })
                    );
                }
                that.byId("idMatvarItem").getBinding("items").filter(oFilters);
            },



        });
    });
