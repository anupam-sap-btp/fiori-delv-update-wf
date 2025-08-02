sap.ui.define([
    "sap/ui/core/mvc/Controller"
], (Controller) => {
    "use strict";

    return Controller.extend("solbdelvdemo.controller.View1", {
        onInit() {
            this.getView().byId("btnSave").setVisible(false);
            this.getView().byId("btnApprove").setVisible(false);
          },
          onPressFetch: function (oEvt) {
            debugger;
            let deliveryNumber = this.byId("inputDelv").getValue();
            let sPath = "/A_OutbDeliveryHeader('" + deliveryNumber + "')";
            this.getView().byId("btnSave").setVisible(false);
            this.getView().byId("btnApprove").setVisible(false);
            this.getView().byId("smartForm").setEditable(false);
            this.getView()
              .byId("smartForm")
              .bindElement({
                path: sPath,
                parameters: {
                  expand:
                    "to_YY1_Haulier_DLH,to_DeliveryDocumentItem,to_DeliveryDocumentPartner,to_DeliveryDocumentPartner/to_Address",
                },
                events: {
                  dataRequested: function () {
                    this.getView().setBusy(true);
                  }.bind(this),
                  dataReceived: function (oEvent) {
                    this.getView().setBusy(false);
    
                    const oData = oEvent.getParameter("data");
                    if (!oData) {
                      MessageToast.show("No data found or error occurred.");
                    } else {
                      console.log("Data fetched:", oData);
                    }
                  }.bind(this),
                },
              });
            this.getView()
              .byId("vl1")
              .bindElement({
                path: sPath,
                parameters: {
                  expand:
                    "to_YY1_Haulier_DLH,to_DeliveryDocumentItem,to_DeliveryDocumentPartner,to_DeliveryDocumentPartner/to_Address",
                },
              });
          },
          clickedToggle: function (oEvt) {
            debugger;
            let gmStatus = this.getView().byId("Sfsf7").getValue();
    
            if (this.getView().byId("smartForm").getEditable() === true) {
              if (gmStatus === "C")
                this.getView().byId("btnApprove").setVisible(true);
              else this.getView().byId("btnSave").setVisible(true);
            } else {
              this.getView().byId("btnSave").setVisible(false);
              this.getView().byId("btnApprove").setVisible(false);
            }
          },
          getShipToName: function (aItems, aCustom) {
            debugger;
            let oModel = this.getOwnerComponent().getModel();
    
            if (aItems && aItems.length > 0) {
              let deliveryNumber = this.getView().byId("inputDelv").getValue();
              let oData = oModel.getProperty(
                "/A_OutbDeliveryPartner(PartnerFunction='SH',SDDocument='" +
                  deliveryNumber +
                  "')/to_Address/FullName"
              );
              return oData || "";
            }
            return null;
          },
          onSave: function (oEvt) {
            debugger;
            let deliveryNumber = this.getView().byId("inputDelv").getValue();
            let plate = this.getView().byId("SFsf4").getValue();
            let haulier = this.getView().byId("SFsf5").getValue();
    
            const oModel = this.getView().getModel();
            const sPath = this.getView()
              .byId("smartForm")
              .getBindingContext()
              .getPath();
    
            const oUpdatedData = {
              YY1_Haulier_DLH: haulier,
              YY1_LicensePlate_DLH: plate,
            };
    
            var that = this;
            oModel.update(sPath, oUpdatedData, {
              merge: true,
              headers: {
                "If-Match": "*",
              },
              success: function () {
                sap.m.MessageToast.show("Delivery updated successfully");
                that.getView().byId("smartForm").setEditable(false);
              },
              error: function (oError) {
                sap.m.MessageBox.error("Update failed. Please check logs.");
              },
            });
          },
          onApprove: async function (oEvt) {
            debugger;
            let baseUrl = this.getExternalUrl();      

            let deliveryNumber = "'" + this.getView().byId("inputDelv").getValue() + "'";
            let licensePlate = this.getView().byId("SFsf4").getValue();
            let haulier = this.getView().byId("SFsf5").getValue();
            let picking = this.byId("smartForm").getBindingContext().getProperty("OverallPickingStatus")
            let goodsmvt = this.byId("smartForm").getBindingContext().getProperty("OverallGoodsMovementStatus")
            let shipto = this.byId("smartForm").getBindingContext().getProperty("ShipToParty")
            let shiptoname = this.getView().byId("txtx").getText();

            let data = {
              definitionId:
                "us10.innoverv-dev.deliveryupdateapproval.approvalProcess",
              context: {
                deliveryNumber: deliveryNumber,
                shipTo: shipto,
                shipToName: shiptoname,
                pickingStatus: picking,
                goodsMovementStatus: goodsmvt,
                haulierName: haulier,
                licensePlate: licensePlate,
              },
            };
            // https://innoverv-dev.launchpad.cfapps.us10.hana.ondemand.com/0d725b76-da8d-4fe7-bea8-6e43360387b4.solbdelvdemo.solbdelvdemo-0.0.1
            
            fetch(
                "/northwind/northwind.svc/Products?$format=json",
                {
                  method: "GET"
                }
              )
                .then((response) => {
                  debugger;
                  if (!response.ok) {
                    throw new Error("Network response was not ok");
                  }
                  return response.json();
                })
                .then((data) => {
                  // sap.m.MessageToast.show("POST successful!");
                  console.log("Response:", data);
                })
                .catch((error) => {
                  debugger;
                  // sap.m.MessageBox.error("POST failed: " + error.message);
                });


    

            fetch(
              "/workflow/rest/v1/workflow-instances",
              {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                },
                body: JSON.stringify(data),
              }
            )
              .then((response) => {
                debugger;
                if (!response.ok) {
                  throw new Error("Network response was not ok");
                }
                return response.json();
              })
              .then((data) => {
                sap.m.MessageToast.show("Delivery sent for approval.");
                console.log("Response:", data);
              })
              .catch((error) => {
                debugger;
                sap.m.MessageBox.error("POST failed: " + error.message);
              });

                            

            // sap.m.MessageToast.show("Delivery sent for approval");
          },
          getExternalUrl: function() {
            debugger;
            let id =  this.getOwnerComponent().getManifestEntry("/sap.app/id");
            let path = id.replaceAll(".", "/");
            let modulePath = jQuery.sap.getModulePath(path);
            var oComponent = sap.ui.core.Component.getOwnerComponentFor(this.getView());
                if (oComponent) {
                    var sAppId = oComponent.getManifestEntry("/sap.app/id");
                    var sAppPath = sAppId.replaceAll(".", "/");
                    var sAppModulePath = jQuery.sap.getModulePath(sAppPath);
                    return sAppModulePath;
                } else {
                    console.error("Component could not be found.");
                    return "";
                }  
          }
    });
});