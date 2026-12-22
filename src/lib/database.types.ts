export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.4"
  }
  public: {
    Tables: {
      accommodation_amenities: {
        Row: {
          accommodation_id: number
          amenity_id: number
        }
        ComputedFields: never
        Insert: {
          accommodation_id: number
          amenity_id: number
        }
        Update: {
          accommodation_id?: number
          amenity_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "accommodation_amenities_accommodation_id_fkey"
            columns: ["accommodation_id"]
            isOneToOne: false
            referencedRelation: "accommodations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "accommodation_amenities_amenity_id_fkey"
            columns: ["amenity_id"]
            isOneToOne: false
            referencedRelation: "amenities"
            referencedColumns: ["id"]
          },
        ]
      }
      accommodation_categories: {
        Row: {
          description_ar: string | null
          description_en: string | null
          id: number
          name_ar: string
          name_en: string
          slug: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          description_ar?: string | null
          description_en?: string | null
          id?: never
          name_ar: string
          name_en: string
          slug: string
          sort_order?: number
        }
        Update: {
          description_ar?: string | null
          description_en?: string | null
          id?: never
          name_ar?: string
          name_en?: string
          slug?: string
          sort_order?: number
        }
        Relationships: []
      }
      accommodation_photos: {
        Row: {
          accommodation_id: number
          alt_ar: string | null
          alt_en: string | null
          credit: string | null
          id: number
          sort_order: number
          url: string
        }
        ComputedFields: never
        Insert: {
          accommodation_id: number
          alt_ar?: string | null
          alt_en?: string | null
          credit?: string | null
          id?: never
          sort_order?: number
          url: string
        }
        Update: {
          accommodation_id?: number
          alt_ar?: string | null
          alt_en?: string | null
          credit?: string | null
          id?: never
          sort_order?: number
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "accommodation_photos_accommodation_id_fkey"
            columns: ["accommodation_id"]
            isOneToOne: false
            referencedRelation: "accommodations"
            referencedColumns: ["id"]
          },
        ]
      }
      accommodations: {
        Row: {
          base_price: number
          bathrooms: number
          bedrooms: number
          beds: number
          category_id: number
          code: string
          cover_photo_url: string | null
          created_at: string
          description_ar: string
          description_en: string
          discount_percent: number
          housekeeping: Database["public"]["Enums"]["housekeeping_status"]
          id: number
          is_published: boolean
          max_guests: number
          name_ar: string
          name_en: string
          size_sqm: number | null
          slug: string
          sort_order: number
          summary_ar: string
          summary_en: string
          updated_at: string
          view_ar: string | null
          view_en: string | null
        }
        ComputedFields: never
        Insert: {
          base_price: number
          bathrooms?: number
          bedrooms?: number
          beds?: number
          category_id: number
          code: string
          cover_photo_url?: string | null
          created_at?: string
          description_ar?: string
          description_en?: string
          discount_percent?: number
          housekeeping?: Database["public"]["Enums"]["housekeeping_status"]
          id?: never
          is_published?: boolean
          max_guests: number
          name_ar: string
          name_en: string
          size_sqm?: number | null
          slug: string
          sort_order?: number
          summary_ar?: string
          summary_en?: string
          updated_at?: string
          view_ar?: string | null
          view_en?: string | null
        }
        Update: {
          base_price?: number
          bathrooms?: number
          bedrooms?: number
          beds?: number
          category_id?: number
          code?: string
          cover_photo_url?: string | null
          created_at?: string
          description_ar?: string
          description_en?: string
          discount_percent?: number
          housekeeping?: Database["public"]["Enums"]["housekeeping_status"]
          id?: never
          is_published?: boolean
          max_guests?: number
          name_ar?: string
          name_en?: string
          size_sqm?: number | null
          slug?: string
          sort_order?: number
          summary_ar?: string
          summary_en?: string
          updated_at?: string
          view_ar?: string | null
          view_en?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "accommodations_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "accommodation_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      amenities: {
        Row: {
          icon: string
          id: number
          name_ar: string
          name_en: string
          slug: string
        }
        ComputedFields: never
        Insert: {
          icon: string
          id?: never
          name_ar: string
          name_en: string
          slug: string
        }
        Update: {
          icon?: string
          id?: never
          name_ar?: string
          name_en?: string
          slug?: string
        }
        Relationships: []
      }
      bookings: {
        Row: {
          cabinId: number | null
          cabinPrice: number | null
          created_at: string
          endDate: string | null
          extrasPrice: number | null
          guestId: number | null
          hasBreakfast: boolean | null
          id: number
          isPaid: boolean | null
          numGuests: number | null
          numNights: number | null
          observations: string | null
          startDate: string | null
          status: string | null
          totalPrice: number | null
        }
        ComputedFields: never
        Insert: {
          cabinId?: number | null
          cabinPrice?: number | null
          created_at?: string
          endDate?: string | null
          extrasPrice?: number | null
          guestId?: number | null
          hasBreakfast?: boolean | null
          id?: number
          isPaid?: boolean | null
          numGuests?: number | null
          numNights?: number | null
          observations?: string | null
          startDate?: string | null
          status?: string | null
          totalPrice?: number | null
        }
        Update: {
          cabinId?: number | null
          cabinPrice?: number | null
          created_at?: string
          endDate?: string | null
          extrasPrice?: number | null
          guestId?: number | null
          hasBreakfast?: boolean | null
          id?: number
          isPaid?: boolean | null
          numGuests?: number | null
          numNights?: number | null
          observations?: string | null
          startDate?: string | null
          status?: string | null
          totalPrice?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "bookings_cabinId_fkey"
            columns: ["cabinId"]
            isOneToOne: false
            referencedRelation: "cabins"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_guestId_fkey"
            columns: ["guestId"]
            isOneToOne: false
            referencedRelation: "guests"
            referencedColumns: ["id"]
          },
        ]
      }
      cabins: {
        Row: {
          created_at: string
          description: string | null
          discount: number | null
          id: number
          image: string | null
          maxCapacity: number | null
          name: string | null
          regularPrice: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          discount?: number | null
          id?: number
          image?: string | null
          maxCapacity?: number | null
          name?: string | null
          regularPrice?: number | null
        }
        Update: {
          created_at?: string
          description?: string | null
          discount?: number | null
          id?: number
          image?: string | null
          maxCapacity?: number | null
          name?: string | null
          regularPrice?: number | null
        }
        Relationships: []
      }
      extras: {
        Row: {
          description_ar: string
          description_en: string
          icon: string
          id: number
          is_active: boolean
          name_ar: string
          name_en: string
          price: number
          pricing: Database["public"]["Enums"]["extra_pricing"]
          slug: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          description_ar?: string
          description_en?: string
          icon: string
          id?: never
          is_active?: boolean
          name_ar: string
          name_en: string
          price: number
          pricing: Database["public"]["Enums"]["extra_pricing"]
          slug: string
          sort_order?: number
        }
        Update: {
          description_ar?: string
          description_en?: string
          icon?: string
          id?: never
          is_active?: boolean
          name_ar?: string
          name_en?: string
          price?: number
          pricing?: Database["public"]["Enums"]["extra_pricing"]
          slug?: string
          sort_order?: number
        }
        Relationships: []
      }
      guest_profiles: {
        Row: {
          country_code: string | null
          created_at: string
          date_of_birth: string | null
          email: string | null
          full_name: string
          id: number
          is_vip: boolean
          marketing_opt_in: boolean
          national_id: string | null
          notes: string | null
          phone: string | null
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          country_code?: string | null
          created_at?: string
          date_of_birth?: string | null
          email?: string | null
          full_name: string
          id?: never
          is_vip?: boolean
          marketing_opt_in?: boolean
          national_id?: string | null
          notes?: string | null
          phone?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          country_code?: string | null
          created_at?: string
          date_of_birth?: string | null
          email?: string | null
          full_name?: string
          id?: never
          is_vip?: boolean
          marketing_opt_in?: boolean
          national_id?: string | null
          notes?: string | null
          phone?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      guests: {
        Row: {
          countryFlag: string | null
          created_at: string
          email: string | null
          fullName: string | null
          id: number
          nationalID: string | null
          nationality: string | null
        }
        ComputedFields: never
        Insert: {
          countryFlag?: string | null
          created_at?: string
          email?: string | null
          fullName?: string | null
          id?: number
          nationalID?: string | null
          nationality?: string | null
        }
        Update: {
          countryFlag?: string | null
          created_at?: string
          email?: string | null
          fullName?: string | null
          id?: number
          nationalID?: string | null
          nationality?: string | null
        }
        Relationships: []
      }
      hotel_settings: {
        Row: {
          address_ar: string | null
          address_en: string | null
          cancellation_free_days: number
          check_in_time: string
          check_out_time: string
          currency: string
          email: string | null
          id: number
          max_nights: number
          min_nights: number
          name_ar: string
          name_en: string
          phone: string | null
          tagline_ar: string | null
          tagline_en: string | null
          tax_rate: number
          timezone: string
          updated_at: string
          weekend_multiplier: number
        }
        ComputedFields: never
        Insert: {
          address_ar?: string | null
          address_en?: string | null
          cancellation_free_days?: number
          check_in_time?: string
          check_out_time?: string
          currency?: string
          email?: string | null
          id?: number
          max_nights?: number
          min_nights?: number
          name_ar: string
          name_en: string
          phone?: string | null
          tagline_ar?: string | null
          tagline_en?: string | null
          tax_rate?: number
          timezone?: string
          updated_at?: string
          weekend_multiplier?: number
        }
        Update: {
          address_ar?: string | null
          address_en?: string | null
          cancellation_free_days?: number
          check_in_time?: string
          check_out_time?: string
          currency?: string
          email?: string | null
          id?: number
          max_nights?: number
          min_nights?: number
          name_ar?: string
          name_en?: string
          phone?: string | null
          tagline_ar?: string | null
          tagline_en?: string | null
          tax_rate?: number
          timezone?: string
          updated_at?: string
          weekend_multiplier?: number
        }
        Relationships: []
      }
      housekeeping_log: {
        Row: {
          accommodation_id: number
          actor_id: string | null
          created_at: string
          from_status: Database["public"]["Enums"]["housekeeping_status"]
          id: number
          note: string | null
          to_status: Database["public"]["Enums"]["housekeeping_status"]
        }
        ComputedFields: never
        Insert: {
          accommodation_id: number
          actor_id?: string | null
          created_at?: string
          from_status: Database["public"]["Enums"]["housekeeping_status"]
          id?: never
          note?: string | null
          to_status: Database["public"]["Enums"]["housekeeping_status"]
        }
        Update: {
          accommodation_id?: number
          actor_id?: string | null
          created_at?: string
          from_status?: Database["public"]["Enums"]["housekeeping_status"]
          id?: never
          note?: string | null
          to_status?: Database["public"]["Enums"]["housekeeping_status"]
        }
        Relationships: [
          {
            foreignKeyName: "housekeeping_log_accommodation_id_fkey"
            columns: ["accommodation_id"]
            isOneToOne: false
            referencedRelation: "accommodations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "housekeeping_log_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          amount: number
          id: number
          kind: Database["public"]["Enums"]["payment_kind"]
          method: Database["public"]["Enums"]["payment_method"]
          note: string | null
          paid_at: string
          recorded_by: string | null
          reference: string | null
          reservation_id: number
        }
        ComputedFields: never
        Insert: {
          amount: number
          id?: never
          kind?: Database["public"]["Enums"]["payment_kind"]
          method: Database["public"]["Enums"]["payment_method"]
          note?: string | null
          paid_at?: string
          recorded_by?: string | null
          reference?: string | null
          reservation_id: number
        }
        Update: {
          amount?: number
          id?: never
          kind?: Database["public"]["Enums"]["payment_kind"]
          method?: Database["public"]["Enums"]["payment_method"]
          note?: string | null
          paid_at?: string
          recorded_by?: string | null
          reference?: string | null
          reservation_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "payments_recorded_by_fkey"
            columns: ["recorded_by"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_reservation_id_fkey"
            columns: ["reservation_id"]
            isOneToOne: false
            referencedRelation: "occupied_nights"
            referencedColumns: ["reservation_id"]
          },
          {
            foreignKeyName: "payments_reservation_id_fkey"
            columns: ["reservation_id"]
            isOneToOne: false
            referencedRelation: "reservation_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_reservation_id_fkey"
            columns: ["reservation_id"]
            isOneToOne: false
            referencedRelation: "reservations"
            referencedColumns: ["id"]
          },
        ]
      }
      reservation_events: {
        Row: {
          actor_id: string | null
          created_at: string
          details: NonNullable<Json>
          event: string
          id: number
          reservation_id: number
        }
        ComputedFields: never
        Insert: {
          actor_id?: string | null
          created_at?: string
          details?: NonNullable<Json>
          event: string
          id?: never
          reservation_id: number
        }
        Update: {
          actor_id?: string | null
          created_at?: string
          details?: NonNullable<Json>
          event?: string
          id?: never
          reservation_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "reservation_events_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reservation_events_reservation_id_fkey"
            columns: ["reservation_id"]
            isOneToOne: false
            referencedRelation: "occupied_nights"
            referencedColumns: ["reservation_id"]
          },
          {
            foreignKeyName: "reservation_events_reservation_id_fkey"
            columns: ["reservation_id"]
            isOneToOne: false
            referencedRelation: "reservation_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reservation_events_reservation_id_fkey"
            columns: ["reservation_id"]
            isOneToOne: false
            referencedRelation: "reservations"
            referencedColumns: ["id"]
          },
        ]
      }
      reservation_extras: {
        Row: {
          extra_id: number
          quantity: number
          reservation_id: number
          total: number
          unit_price: number
        }
        ComputedFields: never
        Insert: {
          extra_id: number
          quantity?: number
          reservation_id: number
          total: number
          unit_price: number
        }
        Update: {
          extra_id?: number
          quantity?: number
          reservation_id?: number
          total?: number
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "reservation_extras_extra_id_fkey"
            columns: ["extra_id"]
            isOneToOne: false
            referencedRelation: "extras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reservation_extras_reservation_id_fkey"
            columns: ["reservation_id"]
            isOneToOne: false
            referencedRelation: "occupied_nights"
            referencedColumns: ["reservation_id"]
          },
          {
            foreignKeyName: "reservation_extras_reservation_id_fkey"
            columns: ["reservation_id"]
            isOneToOne: false
            referencedRelation: "reservation_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reservation_extras_reservation_id_fkey"
            columns: ["reservation_id"]
            isOneToOne: false
            referencedRelation: "reservations"
            referencedColumns: ["id"]
          },
        ]
      }
      reservations: {
        Row: {
          accommodation_id: number
          accommodation_total: number
          adults: number
          amount_paid: number
          arrival_time: string | null
          cancel_reason: string | null
          cancelled_at: string | null
          check_in: string
          check_out: string
          checked_in_at: string | null
          checked_out_at: string | null
          children: number
          code: string
          created_at: string
          created_by: string | null
          discount_total: number
          extras_total: number
          grand_total: number
          guest_id: number
          id: number
          internal_notes: string | null
          nights: number | null
          source: Database["public"]["Enums"]["reservation_source"]
          special_requests: string | null
          status: Database["public"]["Enums"]["reservation_status"]
          tax_total: number
          updated_at: string
          stay_rules: {
            can_cancel: boolean
            can_change: boolean
            can_review: boolean
            free_cancel_until: string
          } | null
        }
        ComputedFields: "stay_rules"
        Insert: {
          accommodation_id: number
          accommodation_total?: number
          adults?: number
          amount_paid?: number
          arrival_time?: string | null
          cancel_reason?: string | null
          cancelled_at?: string | null
          check_in: string
          check_out: string
          checked_in_at?: string | null
          checked_out_at?: string | null
          children?: number
          code?: string
          created_at?: string
          created_by?: string | null
          discount_total?: number
          extras_total?: number
          grand_total?: number
          guest_id: number
          id?: never
          internal_notes?: string | null
          nights?: never
          source?: Database["public"]["Enums"]["reservation_source"]
          special_requests?: string | null
          status?: Database["public"]["Enums"]["reservation_status"]
          tax_total?: number
          updated_at?: string
        }
        Update: {
          accommodation_id?: number
          accommodation_total?: number
          adults?: number
          amount_paid?: number
          arrival_time?: string | null
          cancel_reason?: string | null
          cancelled_at?: string | null
          check_in?: string
          check_out?: string
          checked_in_at?: string | null
          checked_out_at?: string | null
          children?: number
          code?: string
          created_at?: string
          created_by?: string | null
          discount_total?: number
          extras_total?: number
          grand_total?: number
          guest_id?: number
          id?: never
          internal_notes?: string | null
          nights?: never
          source?: Database["public"]["Enums"]["reservation_source"]
          special_requests?: string | null
          status?: Database["public"]["Enums"]["reservation_status"]
          tax_total?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "reservations_accommodation_id_fkey"
            columns: ["accommodation_id"]
            isOneToOne: false
            referencedRelation: "accommodations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reservations_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reservations_guest_id_fkey"
            columns: ["guest_id"]
            isOneToOne: false
            referencedRelation: "guest_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reservations_guest_id_fkey"
            columns: ["guest_id"]
            isOneToOne: false
            referencedRelation: "guest_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      reviews: {
        Row: {
          accommodation_id: number
          body: string
          cleanliness: number | null
          comfort: number | null
          created_at: string
          guest_id: number | null
          id: number
          is_published: boolean
          language: string
          location: number | null
          moderated_at: string | null
          rating: number
          replied_at: string | null
          replied_by: string | null
          reply: string | null
          reservation_id: number | null
          service: number | null
          title: string | null
          value: number | null
        }
        ComputedFields: never
        Insert: {
          accommodation_id: number
          body: string
          cleanliness?: number | null
          comfort?: number | null
          created_at?: string
          guest_id?: number | null
          id?: never
          is_published?: boolean
          language?: string
          location?: number | null
          moderated_at?: string | null
          rating: number
          replied_at?: string | null
          replied_by?: string | null
          reply?: string | null
          reservation_id?: number | null
          service?: number | null
          title?: string | null
          value?: number | null
        }
        Update: {
          accommodation_id?: number
          body?: string
          cleanliness?: number | null
          comfort?: number | null
          created_at?: string
          guest_id?: number | null
          id?: never
          is_published?: boolean
          language?: string
          location?: number | null
          moderated_at?: string | null
          rating?: number
          replied_at?: string | null
          replied_by?: string | null
          reply?: string | null
          reservation_id?: number | null
          service?: number | null
          title?: string | null
          value?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "reviews_accommodation_id_fkey"
            columns: ["accommodation_id"]
            isOneToOne: false
            referencedRelation: "accommodations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_guest_id_fkey"
            columns: ["guest_id"]
            isOneToOne: false
            referencedRelation: "guest_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_guest_id_fkey"
            columns: ["guest_id"]
            isOneToOne: false
            referencedRelation: "guest_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_replied_by_fkey"
            columns: ["replied_by"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_reservation_id_fkey"
            columns: ["reservation_id"]
            isOneToOne: true
            referencedRelation: "occupied_nights"
            referencedColumns: ["reservation_id"]
          },
          {
            foreignKeyName: "reviews_reservation_id_fkey"
            columns: ["reservation_id"]
            isOneToOne: true
            referencedRelation: "reservation_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_reservation_id_fkey"
            columns: ["reservation_id"]
            isOneToOne: true
            referencedRelation: "reservations"
            referencedColumns: ["id"]
          },
        ]
      }
      seasons: {
        Row: {
          ends_on: string
          id: number
          multiplier: number
          name_ar: string
          name_en: string
          starts_on: string
        }
        ComputedFields: never
        Insert: {
          ends_on: string
          id?: never
          multiplier: number
          name_ar: string
          name_en: string
          starts_on: string
        }
        Update: {
          ends_on?: string
          id?: never
          multiplier?: number
          name_ar?: string
          name_en?: string
          starts_on?: string
        }
        Relationships: []
      }
      settings: {
        Row: {
          breakfastPrice: number | null
          created_at: string
          id: number
          maxBookingLength: number | null
          maxGuestsPerBooking: number | null
          minBookingLength: number | null
        }
        ComputedFields: never
        Insert: {
          breakfastPrice?: number | null
          created_at?: string
          id?: number
          maxBookingLength?: number | null
          maxGuestsPerBooking?: number | null
          minBookingLength?: number | null
        }
        Update: {
          breakfastPrice?: number | null
          created_at?: string
          id?: number
          maxBookingLength?: number | null
          maxGuestsPerBooking?: number | null
          minBookingLength?: number | null
        }
        Relationships: []
      }
      staff: {
        Row: {
          avatar_url: string | null
          created_at: string
          deactivated_at: string | null
          full_name: string
          id: string
          is_active: boolean
          phone: string | null
          role: Database["public"]["Enums"]["staff_role"]
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          deactivated_at?: string | null
          full_name: string
          id: string
          is_active?: boolean
          phone?: string | null
          role?: Database["public"]["Enums"]["staff_role"]
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          deactivated_at?: string | null
          full_name?: string
          id?: string
          is_active?: boolean
          phone?: string | null
          role?: Database["public"]["Enums"]["staff_role"]
        }
        Relationships: []
      }
    }
    Views: {
      guest_list: {
        Row: {
          avg_rating: number | null
          country_code: string | null
          created_at: string | null
          email: string | null
          full_name: string | null
          id: number | null
          in_house: boolean | null
          is_vip: boolean | null
          last_stay: string | null
          next_stay: string | null
          nights: number | null
          phone: string | null
          spent: number | null
          stays: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      occupied_nights: {
        Row: {
          accommodation_id: number | null
          category_id: number | null
          night: string | null
          reservation_id: number | null
          revenue: number | null
          room_revenue: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "accommodations_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "accommodation_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reservations_accommodation_id_fkey"
            columns: ["accommodation_id"]
            isOneToOne: false
            referencedRelation: "accommodations"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_list: {
        Row: {
          accommodation_code: string | null
          amount: number | null
          check_in: string | null
          check_out: string | null
          code: string | null
          guest_country: string | null
          guest_name: string | null
          id: number | null
          kind: Database["public"]["Enums"]["payment_kind"] | null
          method: Database["public"]["Enums"]["payment_method"] | null
          note: string | null
          paid_at: string | null
          paid_on: string | null
          recorded_by_name: string | null
          reference: string | null
          reservation_id: number | null
          signed_amount: number | null
          status: Database["public"]["Enums"]["reservation_status"] | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "payments_reservation_id_fkey"
            columns: ["reservation_id"]
            isOneToOne: false
            referencedRelation: "occupied_nights"
            referencedColumns: ["reservation_id"]
          },
          {
            foreignKeyName: "payments_reservation_id_fkey"
            columns: ["reservation_id"]
            isOneToOne: false
            referencedRelation: "reservation_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_reservation_id_fkey"
            columns: ["reservation_id"]
            isOneToOne: false
            referencedRelation: "reservations"
            referencedColumns: ["id"]
          },
        ]
      }
      reservation_list: {
        Row: {
          accommodation_code: string | null
          accommodation_id: number | null
          accommodation_name_ar: string | null
          accommodation_name_en: string | null
          adults: number | null
          amount_paid: number | null
          balance: number | null
          check_in: string | null
          check_out: string | null
          children: number | null
          code: string | null
          created_at: string | null
          grand_total: number | null
          guest_country: string | null
          guest_email: string | null
          guest_id: number | null
          guest_name: string | null
          guest_vip: boolean | null
          id: number | null
          nights: number | null
          source: Database["public"]["Enums"]["reservation_source"] | null
          status: Database["public"]["Enums"]["reservation_status"] | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "reservations_accommodation_id_fkey"
            columns: ["accommodation_id"]
            isOneToOne: false
            referencedRelation: "accommodations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reservations_guest_id_fkey"
            columns: ["guest_id"]
            isOneToOne: false
            referencedRelation: "guest_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reservations_guest_id_fkey"
            columns: ["guest_id"]
            isOneToOne: false
            referencedRelation: "guest_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      review_list: {
        Row: {
          accommodation_code: string | null
          accommodation_id: number | null
          accommodation_name_ar: string | null
          accommodation_name_en: string | null
          body: string | null
          check_in: string | null
          check_out: string | null
          cleanliness: number | null
          comfort: number | null
          created_at: string | null
          guest_country: string | null
          guest_id: number | null
          guest_name: string | null
          guest_vip: boolean | null
          id: number | null
          is_published: boolean | null
          language: string | null
          location: number | null
          moderated_at: string | null
          rating: number | null
          replied_at: string | null
          replied_by_name: string | null
          reply: string | null
          reservation_code: string | null
          reservation_id: number | null
          service: number | null
          state: string | null
          title: string | null
          value: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "reviews_accommodation_id_fkey"
            columns: ["accommodation_id"]
            isOneToOne: false
            referencedRelation: "accommodations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_guest_id_fkey"
            columns: ["guest_id"]
            isOneToOne: false
            referencedRelation: "guest_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_guest_id_fkey"
            columns: ["guest_id"]
            isOneToOne: false
            referencedRelation: "guest_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_reservation_id_fkey"
            columns: ["reservation_id"]
            isOneToOne: true
            referencedRelation: "occupied_nights"
            referencedColumns: ["reservation_id"]
          },
          {
            foreignKeyName: "reviews_reservation_id_fkey"
            columns: ["reservation_id"]
            isOneToOne: true
            referencedRelation: "reservation_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_reservation_id_fkey"
            columns: ["reservation_id"]
            isOneToOne: true
            referencedRelation: "reservations"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      access_requests: {
        Args: Record<PropertyKey, never>
        Returns: {
          created_at: string
          email: string
          full_name: string
          id: string
          last_sign_in_at: string
        }[]
      }
      accommodation_availability: {
        Args: {
          p_check_in: string
          p_check_out: string
          p_ignore_reservation?: number
        }
        Returns: {
          accommodation_id: number
          available: boolean
        }[]
      }
      accommodation_performance: {
        Args: { p_from: string; p_to: string }
        Returns: {
          accommodation_id: number
          adr: number
          avg_rating: number
          nights_sold: number
          occupancy: number
          revenue: number
          reviews: number
          upcoming: number
        }[]
      }
      book_stay: {
        Args: {
          p_accommodation_id: number
          p_adults: number
          p_arrival_time?: string
          p_check_in: string
          p_check_out: string
          p_children?: number
          p_extras?: number[]
          p_special_requests?: string
        }
        Returns: {
          code: string
          id: number
        }[]
      }
      cancel_my_stay: {
        Args: { p_reason?: string; p_reservation_id: number }
        Returns: undefined
      }
      create_reservation: {
        Args: {
          p_accommodation_id: number
          p_adults: number
          p_arrival_time?: string
          p_check_in: string
          p_check_out: string
          p_children?: number
          p_extras?: number[]
          p_guest_id: number
          p_internal_notes?: string
          p_source?: Database["public"]["Enums"]["reservation_source"]
          p_special_requests?: string
          p_status?: Database["public"]["Enums"]["reservation_status"]
        }
        Returns: {
          accommodation_id: number
          accommodation_total: number
          adults: number
          amount_paid: number
          arrival_time: string | null
          cancel_reason: string | null
          cancelled_at: string | null
          check_in: string
          check_out: string
          checked_in_at: string | null
          checked_out_at: string | null
          children: number
          code: string
          created_at: string
          created_by: string | null
          discount_total: number
          extras_total: number
          grand_total: number
          guest_id: number
          id: number
          internal_notes: string | null
          nights: number | null
          source: Database["public"]["Enums"]["reservation_source"]
          special_requests: string | null
          status: Database["public"]["Enums"]["reservation_status"]
          tax_total: number
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "reservations"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      current_guest_id: { Args: Record<PropertyKey, never>; Returns: number }
      current_staff_role: {
        Args: Record<PropertyKey, never>
        Returns: Database["public"]["Enums"]["staff_role"]
      }
      dashboard_metrics: {
        Args: { p_from: string; p_to: string }
        Returns: Json
      }
      extras_performance: {
        Args: { p_from: string; p_to: string }
        Returns: {
          bookings: number
          ever_booked: boolean
          extra_id: number
          quantity: number
          revenue: number
        }[]
      }
      has_staff_role: {
        Args: { roles: Database["public"]["Enums"]["staff_role"][] }
        Returns: boolean
      }
      is_staff: { Args: Record<PropertyKey, never>; Returns: boolean }
      lodge_today: { Args: Record<PropertyKey, never>; Returns: string }
      my_profile: {
        Args: Record<PropertyKey, never>
        Returns: {
          country_code: string
          email: string
          full_name: string
          id: number
          marketing_opt_in: boolean
          phone: string
        }[]
      }
      my_stays: {
        Args: Record<PropertyKey, never>
        Returns: {
          accommodation: Json
          accommodation_total: number
          adults: number
          amount_paid: number
          arrival_time: string
          can_cancel: boolean
          can_change: boolean
          can_review: boolean
          cancelled_at: string
          check_in: string
          check_out: string
          children: number
          code: string
          created_at: string
          extras: Json
          extras_total: number
          free_cancel_until: string
          grand_total: number
          id: number
          nights: number
          review: Json
          special_requests: string
          status: string
          tax_total: number
        }[]
      }
      nightly_rate: {
        Args: { p_accommodation_id: number; p_night: string }
        Returns: number
      }
      payment_daily: {
        Args: { p_from: string; p_to: string }
        Returns: {
          collected: number
          day: string
          method: Database["public"]["Enums"]["payment_method"]
          payments: number
          refunded: number
          refunds: number
        }[]
      }
      period_metrics: { Args: { p_from: string; p_to: string }; Returns: Json }
      public_reviews: {
        Args: {
          p_accommodation_id?: number
          p_limit?: number
          p_min_rating?: number
          p_offset?: number
        }
        Returns: {
          accommodation_id: number
          accommodation_name_ar: string
          accommodation_name_en: string
          accommodation_slug: string
          body: string
          cleanliness: number
          comfort: number
          created_at: string
          guest_country: string
          guest_name: string
          id: number
          language: string
          location: number
          nights: number
          rating: number
          replied_at: string
          reply: string
          service: number
          stayed_on: string
          title: string
          value: number
        }[]
      }
      quote_stay: {
        Args: {
          p_accommodation_id: number
          p_adults: number
          p_check_in: string
          p_check_out: string
          p_children?: number
          p_extras?: number[]
        }
        Returns: {
          accommodation_total: number
          extras: Json
          extras_total: number
          grand_total: number
          nightly: Json
          nights: number
          tax_total: number
        }[]
      }
      rate_calendar: {
        Args: { p_accommodation_id: number; p_from: string; p_nights?: number }
        Returns: {
          night: string
          rate: number
        }[]
      }
      report: { Args: { p_from: string; p_to: string }; Returns: Json }
      review_scores: {
        Args: Record<PropertyKey, never>
        Returns: {
          accommodation_id: number
          cleanliness: number
          comfort: number
          five: number
          four: number
          location: number
          one: number
          rating: number
          reviews: number
          service: number
          three: number
          two: number
          value: number
        }[]
      }
      save_my_profile: {
        Args: {
          p_country_code?: string
          p_full_name: string
          p_marketing_opt_in?: boolean
          p_phone?: string
        }
        Returns: number
      }
      set_housekeeping: {
        Args: {
          p_accommodation_id: number
          p_note?: string
          p_status: Database["public"]["Enums"]["housekeeping_status"]
        }
        Returns: undefined
      }
      staff_directory: {
        Args: { p_days?: number }
        Returns: {
          avatar_url: string
          bookings: number
          created_at: string
          deactivated_at: string
          email: string
          full_name: string
          id: string
          is_active: boolean
          last_sign_in_at: string
          payments: number
          payments_total: number
          phone: string
          role: Database["public"]["Enums"]["staff_role"]
          rooms: number
        }[]
      }
      staff_email: { Args: { p_email: string; p_id: string }; Returns: string }
      stay_calendar: {
        Args: { p_accommodation_id: number; p_from: string; p_to: string }
        Returns: {
          booked: boolean
          night: string
          rate: number
        }[]
      }
      stay_rules: {
        Args: {
          r: Omit<
            Database["public"]["Tables"]["reservations"]["Row"],
            Database["public"]["Tables"]["reservations"]["ComputedFields"]
          >
        }
        Returns: {
          can_cancel: boolean
          can_change: boolean
          can_review: boolean
          free_cancel_until: string
        }[]
      }
      stay_search: {
        Args: { p_check_in: string; p_check_out: string }
        Returns: {
          accommodation_id: number
          available: boolean
          nights_total: number
        }[]
      }
      submit_review: {
        Args: {
          p_body: string
          p_cleanliness?: number
          p_comfort?: number
          p_language?: string
          p_location?: number
          p_rating: number
          p_reservation_id: number
          p_service?: number
          p_title: string
          p_value?: number
        }
        Returns: undefined
      }
      update_my_stay: {
        Args: {
          p_adults: number
          p_arrival_time: string
          p_children: number
          p_reservation_id: number
          p_special_requests: string
        }
        Returns: undefined
      }
    }
    Enums: {
      extra_pricing:
        | "per_stay"
        | "per_night"
        | "per_guest"
        | "per_guest_per_night"
      housekeeping_status: "clean" | "dirty" | "inspected" | "out_of_service"
      payment_kind: "payment" | "refund"
      payment_method: "cash" | "card" | "bank_transfer" | "online"
      reservation_source:
        | "website"
        | "phone"
        | "email"
        | "walk_in"
        | "agency"
        | "admin"
      reservation_status:
        | "pending"
        | "confirmed"
        | "checked_in"
        | "checked_out"
        | "cancelled"
        | "no_show"
      staff_role: "owner" | "manager" | "reception" | "housekeeping"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      extra_pricing: [
        "per_stay",
        "per_night",
        "per_guest",
        "per_guest_per_night",
      ],
      housekeeping_status: ["clean", "dirty", "inspected", "out_of_service"],
      payment_kind: ["payment", "refund"],
      payment_method: ["cash", "card", "bank_transfer", "online"],
      reservation_source: [
        "website",
        "phone",
        "email",
        "walk_in",
        "agency",
        "admin",
      ],
      reservation_status: [
        "pending",
        "confirmed",
        "checked_in",
        "checked_out",
        "cancelled",
        "no_show",
      ],
      staff_role: ["owner", "manager", "reception", "housekeeping"],
    },
  },
} as const
