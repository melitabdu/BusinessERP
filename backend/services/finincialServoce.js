import FinancialAccount from "../models/financialAccount.js";
import FinancialTransaction from "../models/financialTransaction.js";

/**
 * Record a financial transaction and update
 * account balance.
 *
 * Must be called inside a mongoose transaction.
 */

export const recordFinancialTransaction = async ({
  business,

  financialAccount,

  transactionType,

  referenceType,

  referenceId = null,

  amount,

  paymentMethod = "CASH",

  description = "",

  partyType = null,

  partyId = null,

  createdBy = null,

  session,
}) => {
  //-----------------------------------------
  // Validate amount
  //-----------------------------------------

  amount = Number(amount);

  if (amount <= 0) {
    throw new Error("Invalid transaction amount");
  }

  //-----------------------------------------
  // Find account
  //-----------------------------------------

  const account = await FinancialAccount.findOne({
    _id: financialAccount,
    business,
    isActive: true,
  }).session(session);

  if (!account) {
    throw new Error("Financial account not found.");
  }

  //-----------------------------------------
  // Current Balance
  //-----------------------------------------

  const balanceBefore = account.currentBalance;

  let balanceAfter = balanceBefore;

  //-----------------------------------------
  // Update Balance
  //-----------------------------------------

  switch (transactionType) {
    case "INCOME":
    case "TRANSFER_IN":
    case "OPENING_BALANCE":
      balanceAfter += amount;
      break;

    case "EXPENSE":
    case "TRANSFER_OUT":
      balanceAfter -= amount;
      break;

    case "ADJUSTMENT":
      balanceAfter = amount;
      break;

    default:
      throw new Error("Invalid transaction type.");
  }

  //-----------------------------------------
  // Prevent negative cash/bank
  //-----------------------------------------

  if (balanceAfter < 0) {
    throw new Error(
      `Insufficient balance in ${account.accountName}`
    );
  }

  //-----------------------------------------
  // Save account
  //-----------------------------------------

  account.currentBalance = balanceAfter;

  await account.save({ session });

  //-----------------------------------------
  // Save transaction
  //-----------------------------------------

  const [transaction] =
    await FinancialTransaction.create(
      [
        {
          business,

          financialAccount,

          transactionType,

          referenceType,

          referenceId,

          amount,

          balanceBefore,

          balanceAfter,

          paymentMethod,

          description,

          partyType,

          partyId,

          createdBy,
        },
      ],
      { session }
    );

  return transaction;
};