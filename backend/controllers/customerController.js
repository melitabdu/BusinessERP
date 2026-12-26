import mongoose from "mongoose";
import Customer from "../models/customer.js";

/* ============================================================
   GET ALL CUSTOMERS
============================================================ */
export const getCustomers = async (req, res) => {
  try {
    const customers = await Customer.find({
      business: req.business._id,
    }).sort({ createdAt: -1 });

    res.json(customers);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Failed to fetch customers",
    });
  }
};

/* ============================================================
   GET CUSTOMER BY ID
============================================================ */
export const getCustomerById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid customer ID",
      });
    }

    const customer = await Customer.findOne({
      _id: id,
      business: req.business._id,
    });

    if (!customer) {
      return res.status(404).json({
        message: "Customer not found",
      });
    }

    res.json(customer);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to fetch customer",
    });
  }
};

/* ============================================================
   CREATE CUSTOMER
============================================================ */
export const createCustomer = async (req, res) => {
  try {
    const {
      name,
      phone,
      address,
    } = req.body;

    if (!name?.trim()) {
      return res.status(400).json({
        message: "Customer name is required",
      });
    }

    const customer = await Customer.create({
      business: req.business._id,
      name: name.trim(),
      phone,
      address,
      balance: 0,
    });

    res.status(201).json(customer);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to create customer",
    });
  }
};

/* ============================================================
   UPDATE CUSTOMER
============================================================ */
export const updateCustomer = async (req, res) => {
  try {
    const customer =
      await Customer.findOneAndUpdate(
        {
          _id: req.params.id,
          business: req.business._id,
        },
        {
          name: req.body.name,
          phone: req.body.phone,
          address: req.body.address,
        },
        {
          new: true,
        }
      );

    if (!customer) {
      return res.status(404).json({
        message: "Customer not found",
      });
    }

    res.json(customer);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to update customer",
    });
  }
};

/* ============================================================
   DELETE CUSTOMER
============================================================ */
export const deleteCustomer = async (req, res) => {
  try {
    const customer =
      await Customer.findOneAndDelete({
        _id: req.params.id,
        business: req.business._id,
      });

    if (!customer) {
      return res.status(404).json({
        message: "Customer not found",
      });
    }

    res.json({
      message: "Customer deleted successfully",
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to delete customer",
    });
  }
};