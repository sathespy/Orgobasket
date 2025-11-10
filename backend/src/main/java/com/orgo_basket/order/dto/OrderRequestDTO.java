package com.orgo_basket.order.dto;

import lombok.Data;
import java.time.LocalDate;
import java.util.List;

import com.orgo_basket.Product.dto.SpecialOfferDTO;

@Data
public class OrderRequestDTO {

	private String orderId; 
    private String name;
    private String email;
    private String phone;
    private String address;
    private String city;
    private String zipCode;
    private LocationDTO location;
    private List<ItemDTO> items;
    private Double total;
    private LocalDate date;
    private Long userId; 
    private String orderStatus;
    private double orgoCoin;

    // Payment info
    private String paymentId;
    private String orderIdRazorpay;
    private String paymentStatus;
    private String paymentMethod;
    private Double amountPaid;

    @Data
    public static class LocationDTO {
        private String label;
        private CoordsDTO coords;

        @Data
        public static class CoordsDTO {
            private Double lat;
            private Double lng;
        }
    }


    @Data
    public static class ItemDTO {
        private Long id;          // productId
        private String name;      
        private Long variantId;   
        private Double price;     
        private Integer quantity; 
    }
    private SpecialOfferDTO appliedOffer;

}
