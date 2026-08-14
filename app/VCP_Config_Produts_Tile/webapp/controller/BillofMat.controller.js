sap.ui.define(
  [
    "vcpconfigprod/controller/BaseController",
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/m/MessageToast",
  ],
  function (
    BaseController, Controller, Filter, FilterOperator, MessageToast
  ) {
    "use strict";
    var that,
      oGModel;
    return BaseController.extend("vcpconfigprod.controller.BillofMat", {
      /**
       * Called when a controller is instantiated and its View controls (if available) are already created.
       * Can be used to modify the View before it is displayed, to bind event handlers and do other one-time initialization.
       */
      onInit: function () {
        that = this;
        this.bus = sap.ui.getCore().getEventBus();
        this.bus.subscribe("nav", "dateChange", this.dateChange, this);
        this.bus.subscribe("nav", "SearchAsmb", this.onAsmbSearch, this);
        this.bus.subscribe("nav", "filterTreeData", this.filterTree, this);
        const oGModel = this.getOwnerComponent().getModel("oGModel");

        oGModel.bindProperty("/prdId")
          .attachChange(this._onProductChanged.bind(this));


      },
      _onProductChanged: function () {

        const oGModel = this.getOwnerComponent().getModel("oGModel");

        const sPrdId = oGModel.getProperty("/prdId");

        if (!sPrdId) return;

        // reload BOM for new product
        this.aTreeData = [];

        // this.getData('0001-01-01', '9999-12-31');
        this._loadBOMData()
      },
      _loadBOMData: function () {

        const oGModel = this.getOwnerComponent().getModel("oGModel");
        const oModel = this.getOwnerComponent().getModel("BModel");

        sap.ui.core.BusyIndicator.show();

        oModel.callFunction("/getBOMLocProdNode", {
          headers: {
            "x-user-id": that.getUser()
          },

          success: (oData) => {

            sap.ui.core.BusyIndicator.hide();

            let aData = JSON.parse(oData.getBOMLocProdNode);

            if (!aData.length) return;

            aData.sort((a, b) =>
              a.PRODUCT_ID.localeCompare(b.PRODUCT_ID)
            );

            const sPrd = oGModel.getProperty("/prdId");

            const sSel = aData.filter(e => e.PRODUCT_ID === sPrd);

            oGModel.setProperty("/sSel", sSel);

            this.byId("vDepNav").setVisible(false);

            // ⭐ AFTER location resolved → load tree
            this.getData('0001-01-01', '9999-12-31');
          },

          error: () => {
            sap.ui.core.BusyIndicator.hide();
            MessageToast.show("Failed to get Data");
          }
        });
      },


      onAfterRendering: function () {
        that = this;
        that.byId("vDepNav").setVisible(false)

        // oGModel = that.getView().getModel("oGModel");
        // if(sap.ui.Device.system.desktop){
        //   that.byId("bomTree").setVisibleRowCount(25);
        // }else if(sap.ui.Device.system.combi){
        //   that.byId("bomTree").setVisibleRowCount(15);
        // } else if (sap.ui.Device.system.phone) {
        //   that.byId("bomTree").setVisibleRowCount(10);
        // }
        // var elementWithScrollbar = document.querySelector(".mainHBox");
        // if (elementWithScrollbar) {
        //   elementWithScrollbar.scrollIntoView({
        //     behavior: "smooth",
        //     block: "start"
        //   });
        //   elementWithScrollbar.scrollTop = 0;
        // }
        if (oGModel) {
          oGModel
        } else {
          oGModel = this.getView().getModel("oGModel");
        }
        if (this.getView()) {
          var lModel = this.getView().getModel("BModel");
        } else {
          var lModel = that.getView().getModel("BModel")
        }
        var oModel = lModel;
        // sap.ui.core.BusyIndicator.show();
        //Get service
        // oModel.callFunction("/getBOMLocProdNode", {
        //   headers: {
        //     "x-user-id": that.getUser();
        //   },
        //   success: function (oData) {
        //     sap.ui.core.BusyIndicator.hide();
        //     var oDataModel = new sap.ui.model.json.JSONModel();
        //     let aData = JSON.parse(oData.getBOMLocProdNode)
        //     if (aData.length > 0) {
        //       // aData = aData.filter(item => item.PROD_TYPE === 'KMAT' || item.PROD_TYPE==='ZVEH');
        //       aData = aData.sort((a, b) => (a.PRODUCT_ID.toString().toLowerCase() > b.PRODUCT_ID.toString().toLowerCase()) ? 1 : -1)
        //       oDataModel.setData({
        //         results: aData
        //       });
        //       if (aData[0].ACCESS_NODE) {
        //         aData[0].ACCESS_NODE = " / " + aData[0].ACCESS_NODE;
        //       }
        //       // that.byId("bomList").setModel(oDataModel);
        //       // oGModel.setProperty("/prdId", aData[0].PRODUCT_ID);
        //       // oGModel.setProperty("/locId", aData[0].LOCATION_ID);
        //       var sPrd = oGModel.getProperty("/prdId")
        //       var sSel = aData.filter((e) => {
        //         if (e.PRODUCT_ID == sPrd) {
        //           return e
        //         }
        //       })
        //       oGModel.setProperty("/sSel", sSel);
        //       that.getView().byId("vDepNav").setVisible(false);
        //       that.getData('0001-01-01', '9999-12-31');



        //     }
        //   },
        //   error: function () {
        //     sap.ui.core.BusyIndicator.hide();
        //     MessageToast.show("Failed to get Data");
        //   },
        // })
        setTimeout(() => {
          // var obj = [{
          //   PRODUCT_ID: oGModel.getProperty("/prdId"),
          //   LOCATION_ID: oGModel.getProperty("/locId"),
          //   PROD_DESC: oGModel.getProperty("/prdIdDesc"),
          //   LOCATION_DESC: oGModel.getProperty("/locIdDesc")
          // }];
          // oGModel.setProperty("viewData", obj);
          // that.getView().setModel(oGModel, "viewModel")
        }, 1000)

        // that.byId("idSelConfigPrdct").setText(oGModel.getProperty("/prdId"));
      },
      getData(VALID_FROM, VALID_TO, sText) {
        sap.ui.core.BusyIndicator.show();
        let oModel1 = this.getView().getModel("oGModel");;
        var sPrdId = oModel1.getProperty("/prdId");
        var sLocId = oModel1.getProperty("/sSel");
        var oModel = that.getOwnerComponent().getModel("BModel");
        if (sLocId == '' || sPrdId == '') {
          that.byId("_IDGenHBox1").setVisible(false)
          MessageToast.show("No Assembly's for this " + sPrdId + " Product")
          return;
        }
        that.byId("_IDGenHBox1").setVisible(true)
        sap.ui.core.BusyIndicator.show();
        // if (Date == '') {
        //   Date = that.getCurrentDateInFormat();
        // }
        oModel.callFunction("/getMultiBOMODConditionNew", {
          method: "GET",
          urlParameters: {
            LOCATION_ID: sLocId[0].LOCATION_ID,
            PRODUCT_ID: sPrdId,
            VALID_FROM: VALID_FROM,
            VALID_TO: VALID_TO
          },
          success: function (oData) {
            that.aTreeData = [];
            var compressedData = Uint8Array.from(atob(JSON.parse(oData.getMultiBOMODConditionNew).compressed), c => c.charCodeAt(0));
 
            // Decompress using pako
            var decompressed = window.pako.inflate(compressedData, { to: "string" });

            // Parse JSON
            var aData = JSON.parse(decompressed);
            // let aData = JSON.parse(oData.getMultiBOMODConditionNew);
            if (aData.length > 0) {
              aData = aData.sort((a, b) => (a.ASSEMBLY > b.ASSEMBLY) ? 1 : -1)
              that.aTreeData = aData;
              if (sText) {
                return that.onAsmbSearch(null, null, { sAsmb: sText })
              }
              var oDataModel = new sap.ui.model.json.JSONModel();
              oDataModel.setData({
                items: that.aTreeData
              })
              that.byId("bomTree").setModel(oDataModel);
            } else {
              that.byId("bomTree").setModel(new sap.ui.model.json.JSONModel());
            }
            sap.ui.core.BusyIndicator.hide();
          },
          error: function () {
            sap.ui.core.BusyIndicator.hide();
            that.byId("bomTree").setModel(new sap.ui.model.json.JSONModel());
          },
        });
      },
      openObjDep: function (oEvent) {
        let obj = oEvent.getSource().getBindingContext().getObject();
        that.getView().byId("idObjHeader").setText(`Object Dependency for Assembly: ${obj.ASSEMBLY}`)
        that.getView().byId("charSearch").setValue('');
        var ObjDepData = [];
        that.filteredRecords = [];
        if (obj.OBJ_DEP) {
          var oModel = that.getOwnerComponent().getModel("BModel");
          sap.ui.core.BusyIndicator.show();
          var aDep = obj.OBJ_DEP.toString().split("|");
          //getBOMMultiObjDep
          oModel.callFunction("/getBOMMultiObjDep", {
            method: "GET",
            urlParameters: {
              OBJ_DEP: obj.OBJ_DEP.toString()
            },
            success: function (oData) {
              sap.ui.core.BusyIndicator.hide();
              var oDataModel = new sap.ui.model.json.JSONModel();
              var aData = JSON.parse(oData.getBOMMultiObjDep);
              if (aData.length > 0) {
                that.filteredRecords = aData.filter(record => aDep.includes(record.DEPENDENCY));
                // let iHeight = that.filteredRecords.length * 14
                // that.byId("codeEditor").setHeight(iHeight + "px")
                const groupedRecords = that.filteredRecords.reduce((acc, record) => {
                  if (!acc[record.DEPENDENCY]) {
                    acc[record.DEPENDENCY] = { ...record, LINE: record.LINE };
                  } else {
                    acc[record.DEPENDENCY].LINE += '\n' + record.LINE;
                  }
                  return acc;
                }, {});
                ObjDepData = Object.values(groupedRecords)
              }
              if (ObjDepData.length == 0) {
                that.byId("idChartab").setModel(new sap.ui.model.json.JSONModel());
                that.getView().byId("vDepNav").setVisible(false);
                return MessageToast.show("No Object Dependency Characteristics");
              }
              ObjDepData.sort(function (a, b) {
                if (a.DEPENDENCY !== b.DEPENDENCY) {
                  return a.DEPENDENCY.localeCompare(b.DEPENDENCY);
                }
              });
              that.setResponsiveCodeEditorHeights(ObjDepData);
              oDataModel.setData({
                results: ObjDepData
              })
              that.byId("idChartab").setModel(oDataModel);
              that.getView().byId("vDepNav").setVisible(true);
              // setTimeout(() => {
              //   that.modifyUI();
              // }, 500);
              sap.ui.core.BusyIndicator.hide();
            },
            error: function () {
              sap.ui.core.BusyIndicator.hide();
              MessageToast.show("No Object Dependency Characteristics");
              that.getView().byId("vDepNav").setVisible(false);
            },
          });
        } else {
          that.byId("idChartab").setModel(new sap.ui.model.json.JSONModel());
          that.getView().byId("vDepNav").setVisible(false);
          MessageToast.show("No Object Dependency Characteristics");
        }

      },
      setResponsiveCodeEditorHeights: function (colData) {
        const aData = colData;
        if (!aData || !Array.isArray(aData)) return;
        const screenHeight = window.innerHeight;
        const topOffset = 100
        const availableHeight = screenHeight - topOffset;
        const rowCount = aData.length || 1;
        const MIN_HEIGHT = 100;
        const MAX_HEIGHT = 300;
        let perEditorHeight = availableHeight / rowCount;
        perEditorHeight = Math.max(MIN_HEIGHT, Math.min(perEditorHeight, MAX_HEIGHT));
        that.byId("codeEditor").setHeight(perEditorHeight + "px")

      },
      dateChange: function (_x, _y, z) {
        z = {
          sValidFrom: that.byId("dtValidFrom").getValue(),
          svalidTo: that.byId("dtValidTO").getValue(),
          sAsmb: that.byId("asmbSearch").getValue()
        };
        if (z.sValidFrom && z.svalidTo) {
          that.getData(z.sValidFrom, z.svalidTo, z.sAsmb.toString().trim());
        }
        else if (z.sValidFrom == '' && z.svalidTo == '') {
          that.getData('0001-01-01', '9999-12-31', z.sAsmb.toString().trim());
        }
      },
      onAsmbSearch: function (_x, _y, z) {
        var aFilteredTree = [];
        if (!z) {
          z = { sAsmb: _x.getParameters().query };
        }
        if (that.aTreeData.length > 0 && z.sAsmb.toString().trim() != '') {
          var aFilteredTree = [];
          function filterAssembly(data, targetAssembly) {
            let result = [];
            data.forEach(item => {
              let sText = targetAssembly.toString().toUpperCase()
              if (item.ASSEMBLY.toString().toUpperCase().trim().includes(sText)
                || item.COMP_DESC.toString().toUpperCase().trim().includes(sText) || item.LOCATION_ID.toString().toUpperCase().trim().includes(sText)) {
                result.push(item);
              }

              if (item.children && item.children.length > 0) {
                result = result.concat(filterAssembly(item.children, targetAssembly));
              }
            });

            return result;
          }
          aFilteredTree = filterAssembly(that.aTreeData, z.sAsmb.toString().trim());
        }
        else {
          aFilteredTree = that.aTreeData;
        }
        sap.ui.core.BusyIndicator.hide();
        var oDataModel = new sap.ui.model.json.JSONModel();
        oDataModel.setData({
          items: aFilteredTree
        })
        that.byId("bomTree").setModel(oDataModel);
      },
      filterTree: function (_x, _y, z) {
        var aFilteredTree = [];
        if (that.aTreeData.length > 0) {
          var aFilteredTree = [];
          function filterAssembly(data, targetAssembly) {
            let result = [];
            data.forEach(item => {
              if (item[z.flag] == 'X') {
                result.push(item);
              }

              if (item.children && item.children.length > 0) {
                result = result.concat(filterAssembly(item.children, targetAssembly));
              }
            });

            return result;
          }
          aFilteredTree = filterAssembly(that.aTreeData, 'X');
        }
        else {
          aFilteredTree = that.aTreeData;
        }
        sap.ui.core.BusyIndicator.hide();
        var oDataModel = new sap.ui.model.json.JSONModel();
        oDataModel.setData({
          items: aFilteredTree
        })
        that.byId("bomTree").setModel(oDataModel);
      },
      filterTree1: function (_x, _y, z) {
        var aFilteredTree = [];
        if (that.aTreeData.length > 0) {
          function filterData(data, field) {
            let result = [];

            data.forEach(item => {
              if (item[field] === 'X') {
                aFilteredTree.push(item);
              }

              if (item.children && item.children.length > 0) {
                const filteredChildren = filterData(item.children, field);
                if (filteredChildren.length > 0) {
                  // Clone the item and assign the filtered children to it
                  const itemWithFilteredChildren = { ...item, children: filteredChildren };
                  aFilteredTree.push(itemWithFilteredChildren);
                }
              }
            });

            return result;
          }
          function filterDataConfig(data, field) {
            let results = [];

            // Recursive function to traverse the tree
            function traverse(node) {
              let newNode = null;

              // If the node's field is "X", we want to include it
              if (node[field] === "X") {
                // Make a shallow copy of the node
                newNode = { ...node };

                // If the node has children, filter them recursively
                if (node.children && node.children.length > 0) {
                  newNode.children = node.children
                    .map(child => traverse(child)) // Recursively filter children
                    .filter(child => child !== null); // Remove nulls
                }
              }
              else if (node.children && node.children.length > 0) {
                // If the node itself doesn't match, check its children
                let filteredChildren = node.children
                  .map(child => traverse(child))
                  .filter(child => child !== null);

                // If any child matches, include this node with the filtered children
                if (filteredChildren.length > 0) {
                  newNode = { ...node, children: filteredChildren };
                }
              }

              return newNode;
            }

            // Start traversal from the root nodes
            data.forEach(node => {
              const result = traverse(node);
              if (result !== null) {
                results.push(result);
              }
            });

            return results;
          }
          if (z.flag == 'CONFIGURABLE') {
            aFilteredTree = filterDataConfig(that.aTreeData, z.flag);
          }
          else {
            filterData(that.aTreeData, z.flag);
          }
        }
        else {
          aFilteredTree = that.aTreeData;
        }

        var oDataModel = new sap.ui.model.json.JSONModel();
        oDataModel.setData({
          items: aFilteredTree
        })
        that.byId("bomTree").setModel(oDataModel);
      },
      closeSideNav: function () {
        that.getView().byId("vDepNav").setVisible(false);
      },
      customSearch: function (oEvent) {
        var sQuery = "", oDataModel = new sap.ui.model.json.JSONModel();;
        if (oEvent) {
          sQuery = oEvent.getParameter("value") || oEvent.getParameter("newValue");
        }
        if (sQuery == '') {
          return BindData(that.filteredRecords)
        }

        let aSearchData = that.filteredRecords.filter(f => f.DEPENDENCY.toString().toUpperCase().includes(sQuery.toUpperCase()) == true || f.LINE.toString().toUpperCase().includes(sQuery.toUpperCase()) == true)
        BindData(aSearchData);
        function BindData(searchData) {
          var ObjDepData = [];
          const groupedRecords = searchData.reduce((acc, record) => {
            if (!acc[record.DEPENDENCY]) {
              acc[record.DEPENDENCY] = { ...record, LINE: record.LINE };
            } else {
              acc[record.DEPENDENCY].LINE += '\n ' + record.LINE;
            }
            return acc;
          }, {});
          ObjDepData = Object.values(groupedRecords)
          if (ObjDepData.length == 0) {
            that.byId("idChartab").setModel(new sap.ui.model.json.JSONModel());
            return;
          }
          ObjDepData.sort(function (a, b) {
            if (a.DEPENDENCY !== b.DEPENDENCY) {
              return a.DEPENDENCY.localeCompare(b.DEPENDENCY);
            }
          });
          oDataModel.setData({
            results: ObjDepData
          })
          that.byId("idChartab").setModel(oDataModel);
        }

      },
      oncharSearch: function (oEvent) {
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
                new Filter("DEPENDENCY", FilterOperator.Contains, sQuery)
              ],
              and: false,
            })
          );
        }
        that.byId("idChartab").getBinding("items").filter(oFilters);
      },
      expandBelowNodes: async function (oEvent) {
        var oTreeTable = this.byId("bomTree");
        oTreeTable.setBusy(true);
        var sPath = oEvent.getSource().getBindingContext().getPath();
        await this._expandAllNodes(oTreeTable, sPath);
        oTreeTable.setBusy(false);
      },

      _expandAllNodes: async function (oTreeTable, sPath) {
        try {
          await this._expandNodeAsync(oTreeTable, sPath);
          var oModel = oTreeTable.getModel();
          var aChildren = oModel.getProperty(sPath + "/children");
          if (Array.isArray(aChildren) && aChildren.length > 0) {
            for (let i = 0; i < aChildren.length; i++) {
              let sChildPath = sPath + "/children/" + i;
              await this._expandAllNodes(oTreeTable, sChildPath);
            }
          }
        } catch (error) {
          console.error("Error expanding nodes:", error);
        }
      },

      _expandNodeAsync: function (oTreeTable, sPath) {
        return new Promise((resolve) => {
          var iIndex = this._getIndexByPath(oTreeTable, sPath);
          if (iIndex !== -1) {
            oTreeTable.expand(iIndex);
            setTimeout(resolve, 100);
          } else {
            resolve();
          }
        });
      },
      _getIndexByPath: function (oTreeTable, sPath) {
        var oBinding = oTreeTable.getBinding("rows");
        if (!oBinding) {
          return -1; // No binding, cannot find the index
        }
        var iLength = oBinding.getLength();
        var aContexts = [];
        var iBatchSize = 100;
        for (var i = 0; i < iLength; i += iBatchSize) {
          // Fetch records in batches using getContexts
          aContexts = aContexts.concat(oBinding.getContexts(i, iBatchSize));
        }
        for (var j = 0; j < aContexts.length; j++) {
          if (aContexts[j] && aContexts[j].getPath() === sPath) {
            return j; // Return the index in the full dataset
          }
        }
        return -1; // Path not found
      },
      modifyUI: function () {
        var dragButton = document.querySelector('[id*="dragButton"]');
        var sideNav = document.querySelector('[id*="vDepNav"]');

        // Variables to track mouse positions
        var mouseX = 0;
        var mouseY = 0;
        var offsetX = 0;
        var offsetY = 0;
        var isDragging = false;

        // Mouse down event handler
        dragButton.addEventListener("mousedown", function (event) {
          // Set dragging flag to true
          isDragging = true;

          // Calculate offset between mouse position and button position
          offsetX = event.clientX - dragButton.getBoundingClientRect().left;
          offsetY = event.clientY - dragButton.getBoundingClientRect().top;

          // Update mouse positions
          mouseX = event.clientX;
          mouseY = event.clientY;

          // Prevent default behavior to avoid text selection
          event.preventDefault();
        });

        // Mouse move event handler
        document.addEventListener("mousemove", function (event) {
          // Check if dragging flag is set to true
          if (isDragging) {
            // Calculate new button position
            var newX = event.clientX - offsetX;
            var newY = event.clientY - offsetY;

            // Move the button
            sideNav.style.left = newX + "px";
            sideNav.style.top = newY + "px";

            // Update mouse positions
            mouseX = event.clientX;
            mouseY = event.clientY;
          }
        });

        // Mouse up event handler
        document.addEventListener("mouseup", function (event) {
          // Reset dragging flag to false
          isDragging = false;
        });
      },
      getGroup: function (oContext) {
        return "Object Dependency: " + oContext.getProperty('DEPENDENCY');
      },
      getCurrentDateInFormat() {
        var today = new Date();

        var year = today.getFullYear();

        var month = today.getMonth() + 1;
        month = month < 10 ? '0' + month : month; // Add leading zero if month is less than 10

        var day = today.getDate();
        day = day < 10 ? '0' + day : day; // Add leading zero if day is less than 10

        return year + '-' + month + '-' + day;
      },
      addLineBreaks: function (sText) {
        if (sText) {
          // Replace spaces with newlines and wrap in <pre> tag
          return sText.replace(/,/g, "\n");
        }
        return sText;
      },
      // handleValidityChange: function () {
      //   sap.ui.controller("vcpapp.vcpbommulti.controller.Home").handleValidityChange();
      // },
      // onSearchAsmb: function () {
      //   sap.ui.controller("vcpapp.vcpbommulti.controller.Home").onSearchAsmb(that.getView().byId("asmbSearch").getValue());
      // },
      setDefault: function () {
        that.getView().byId("dtValidFrom").setValue('');
        that.getView().byId("dtValidTO").setValue('');
        that.getView().byId("asmbSearch").setValue('');
      },
      filterTreeData: function (flag) {
        that.setDefault();
        if (flag === "R") {
          return that.handleValidityChange()
        }
        that.filterTree2(flag);
      },
      handleValidityChange: function () {
        var sValidFrom = "",
          svalidTo = "",
          sAsmb = "";
        that.bus.publish("nav", "dateChange", {
          sValidFrom,
          svalidTo,
          sAsmb
        });

      },
      onSearchAsmb: function (value) {
        let sAsmb = value.mParameters.query;
        that.bus.publish("nav", "SearchAsmb", {
          sAsmb
        });
      },
      filterTree2: function (flag) {
        // that.setDefault();
        if (flag == 'R') {
          return that.handleValidityChange();
        }
        that.bus.publish("nav", "filterTreeData", {
          flag
        });
      },
      onSelectionofPrpType: function (oEvent) {
        var oEv = oEvent.getSource()
        var flag = that.byId("idBomTabC").getSelectedKey();
        if (flag == "1") {
          flag = "CONFIGURABLE"
        } else if (flag == "2") {
          flag = "PHANTOM_IND"
        } else if (flag == "3") {
          flag = "CLASS_FLG"
        } else {
          if (flag == "0") {
            flag = "R"
            return that.handleValidityChange()
          }
        }
        that.bus.publish("nav", "filterTreeData", {
          flag
        });

      }
    });
  }
);