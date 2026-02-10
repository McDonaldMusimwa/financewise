import { T as TSS_SERVER_FUNCTION, c as createServerFn } from "../server.js";
import "./polyfills-Ch4aLodV.js";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { parse } from "csv-parse/sync";
import "@tanstack/history";
import "@tanstack/router-core/ssr/client";
import "@tanstack/router-core";
import "node:async_hooks";
import "@tanstack/router-core/ssr/server";
import "h3-v2";
import "tiny-invariant";
import "seroval";
import "react/jsx-runtime";
import "@tanstack/react-router/ssr/server";
import "@tanstack/react-router";
const createServerRpc = (serverFnMeta, splitImportFn) => {
  const url = "/_serverFn/" + serverFnMeta.id;
  return Object.assign(splitImportFn, {
    url,
    serverFnMeta,
    [TSS_SERVER_FUNCTION]: true
  });
};
let db = null;
function getDatabase() {
  if (!db) {
    if (typeof globalThis !== "undefined" && "DB" in globalThis) {
      db = globalThis.DB;
    } else if (typeof globalThis !== "undefined" && "env" in globalThis && globalThis.env?.DB) {
      db = globalThis.env.DB;
    } else {
      throw new Error("D1 Database not available. Make sure to run with wrangler dev or deploy to Cloudflare.");
    }
  }
  return db;
}
const statementQueries = {
  getByUserId: async (userId) => {
    const db2 = getDatabase();
    const result = await db2.prepare("SELECT * FROM statements WHERE user_id = ? ORDER BY upload_date DESC").bind(userId).all();
    return result.results || [];
  },
  getById: async (id) => {
    const db2 = getDatabase();
    const result = await db2.prepare("SELECT * FROM statements WHERE id = ?").bind(id).first();
    return result;
  },
  create: async (statement) => {
    const db2 = getDatabase();
    const result = await db2.prepare(`
      INSERT INTO statements (user_id, file_name, file_url, bank_name, statement_period)
      VALUES (?, ?, ?, ?, ?)
    `).bind(
      statement.user_id,
      statement.file_name,
      statement.file_url,
      statement.bank_name,
      statement.statement_period
    ).run();
    return result.meta.last_row_id || 0;
  },
  updateStatus: async (id, status, totalTransactions) => {
    const db2 = getDatabase();
    if (totalTransactions !== void 0) {
      await db2.prepare("UPDATE statements SET status = ?, total_transactions = ? WHERE id = ?").bind(status, totalTransactions, id).run();
    } else {
      await db2.prepare("UPDATE statements SET status = ? WHERE id = ?").bind(status, id).run();
    }
  }
};
const transactionQueries = {
  getByStatementId: async (statementId) => {
    const db2 = getDatabase();
    const result = await db2.prepare("SELECT * FROM transactions WHERE statement_id = ? ORDER BY transaction_date DESC").bind(statementId).all();
    return result.results || [];
  },
  getByUserId: async (userId, limit) => {
    const db2 = getDatabase();
    const query = limit ? "SELECT * FROM transactions WHERE user_id = ? ORDER BY transaction_date DESC LIMIT ?" : "SELECT * FROM transactions WHERE user_id = ? ORDER BY transaction_date DESC";
    const statement = db2.prepare(query);
    const boundStatement = limit ? statement.bind(userId, limit) : statement.bind(userId);
    const result = await boundStatement.all();
    return result.results || [];
  },
  create: async (transaction) => {
    const db2 = getDatabase();
    const result = await db2.prepare(`
      INSERT INTO transactions (statement_id, user_id, transaction_date, description, amount, balance, category)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).bind(
      transaction.statement_id,
      transaction.user_id,
      transaction.transaction_date,
      transaction.description,
      transaction.amount,
      transaction.balance,
      transaction.category
    ).run();
    return result.meta.last_row_id || 0;
  },
  bulkCreate: async (transactions) => {
    const db2 = getDatabase();
    const statements = transactions.map(
      (txn) => db2.prepare(`
        INSERT INTO transactions (statement_id, user_id, transaction_date, description, amount, balance, category)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).bind(
        txn.statement_id,
        txn.user_id,
        txn.transaction_date,
        txn.description,
        txn.amount,
        txn.balance,
        txn.category
      )
    );
    await db2.batch(statements);
  },
  getCategoryAggregation: async (statementId) => {
    const db2 = getDatabase();
    const result = await db2.prepare(`
      SELECT 
        category,
        COUNT(*) as count,
        SUM(amount) as total,
        AVG(amount) as average
      FROM transactions
      WHERE statement_id = ? AND category IS NOT NULL
      GROUP BY category
      ORDER BY total DESC
    `).bind(statementId).all();
    return result.results || [];
  }
};
function getEnvVar(key, fallback = "") {
  if (typeof globalThis !== "undefined" && "env" in globalThis) {
    return globalThis.env?.[key] || fallback;
  }
  return process.env[key] || fallback;
}
function getR2Config() {
  const config = {
    accountId: getEnvVar("CLOUDFLARE_R2_ACCOUNT_ID"),
    accessKeyId: getEnvVar("CLOUDFLARE_R2_ACCESS_KEY_ID"),
    secretAccessKey: getEnvVar("CLOUDFLARE_R2_SECRET_ACCESS_KEY"),
    bucketName: getEnvVar("CLOUDFLARE_R2_BUCKET_NAME", "finace")
  };
  console.log("R2 Config:", {
    accountId: config.accountId ? `${config.accountId.substring(0, 8)}...` : "MISSING",
    accessKeyId: config.accessKeyId ? `${config.accessKeyId.substring(0, 8)}...` : "MISSING",
    secretAccessKey: config.secretAccessKey ? "SET" : "MISSING",
    bucketName: config.bucketName
  });
  return config;
}
function getS3Client() {
  const config = getR2Config();
  return new S3Client({
    region: "auto",
    endpoint: `https://${config.accountId}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: config.accessKeyId,
      secretAccessKey: config.secretAccessKey
    }
  });
}
async function uploadToR2(file, userId, fileName) {
  const config = getR2Config();
  if (!config.accountId || !config.accessKeyId || !config.secretAccessKey) {
    throw new Error("R2 credentials not configured. Please check your .env file.");
  }
  const s3Client = getS3Client();
  const buffer = Buffer.from(await file.arrayBuffer());
  const key = `statements/${userId}/${fileName}`;
  console.log("Attempting upload to R2:", {
    bucket: config.bucketName,
    key,
    size: buffer.length
  });
  try {
    await s3Client.send(new PutObjectCommand({
      Bucket: config.bucketName,
      Key: key,
      Body: buffer,
      ContentType: file.type || "text/csv"
    }));
    console.log(`File uploaded successfully to R2: ${key}`);
    return key;
  } catch (error) {
    console.error("R2 Upload Error Details:", {
      message: error.message,
      code: error.code,
      statusCode: error.$metadata?.httpStatusCode,
      requestId: error.$metadata?.requestId,
      name: error.name
    });
    throw new Error(`Failed to upload file to R2: ${error.message}`);
  }
}
function parseCSV(csvContent) {
  try {
    const lines = csvContent.split("\n").filter((line) => line.trim());
    if (lines[0]?.includes("Statement Enquiry")) {
      return parseBankStatementFormat(csvContent);
    }
    const records = parse(csvContent, {
      columns: true,
      skip_empty_lines: true,
      trim: true
    });
    return records.map((record) => {
      const date = record.Date || record.date || record["Transaction Date"] || record["Posting Date"];
      const description = record.Description || record.description || record.Memo || record.Details;
      const amount = parseFloat(record.Amount || record.amount || record.Debit || record.Credit || "0");
      const balance = record.Balance || record.balance ? parseFloat(record.Balance || record.balance) : void 0;
      return {
        date: formatDate(date),
        description: description || "Unknown",
        amount,
        balance
      };
    });
  } catch (error) {
    console.error("Error parsing CSV:", error);
    throw new Error("Failed to parse CSV file");
  }
}
function parseBankStatementFormat(csvContent) {
  const records = parse(csvContent, {
    columns: false,
    skip_empty_lines: true,
    trim: true,
    from_line: 5
    // Skip first 4 metadata rows
  });
  return records.filter((record) => {
    return record.length >= 3 && record[0] && record[0].match(/\d{2}[A-Za-z]{3}\d{4}/);
  }).map((record) => {
    const date = record[0];
    const description = record[1] || "Unknown";
    const amount = parseFloat(record[2]?.replace(/[^\d.-]/g, "") || "0");
    const balance = record[3] ? parseFloat(record[3].replace(/[^\d.-]/g, "")) : void 0;
    return {
      date: formatDate(date),
      description,
      amount,
      balance
    };
  });
}
function formatDate(dateStr) {
  try {
    const monthMap = {
      "jan": 0,
      "feb": 1,
      "mar": 2,
      "apr": 3,
      "may": 4,
      "jun": 5,
      "jul": 6,
      "aug": 7,
      "sep": 8,
      "oct": 9,
      "nov": 10,
      "dec": 11
    };
    const match = dateStr.match(/(\d{2})([A-Za-z]{3})(\d{4})/);
    if (match) {
      const [, day, month, year] = match;
      const monthIndex = monthMap[month.toLowerCase()];
      if (monthIndex !== void 0) {
        const date2 = new Date(parseInt(year), monthIndex, parseInt(day));
        return date2.toISOString().split("T")[0];
      }
    }
    const date = new Date(dateStr);
    if (!isNaN(date.getTime())) {
      return date.toISOString().split("T")[0];
    }
    const parts = dateStr.split(/[\/\-]/);
    if (parts.length === 3) {
      const [a, b, c] = parts.map((p) => parseInt(p));
      const attempt1 = new Date(c, a - 1, b);
      if (!isNaN(attempt1.getTime())) {
        return attempt1.toISOString().split("T")[0];
      }
      const attempt2 = new Date(c, b - 1, a);
      if (!isNaN(attempt2.getTime())) {
        return attempt2.toISOString().split("T")[0];
      }
    }
    return (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
  } catch {
    return (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
  }
}
function categorizeTransaction(description) {
  const desc = description.toLowerCase();
  if (desc.includes("restaurant") || desc.includes("cafe") || desc.includes("coffee") || desc.includes("food") || desc.includes("pizza") || desc.includes("burger") || desc.includes("grocery") || desc.includes("supermarket") || desc.includes("market") || desc.includes("spar") || desc.includes("kfc") || desc.includes("takealot")) {
    return "Food & Dining";
  }
  if (desc.includes("gas") || desc.includes("fuel") || desc.includes("uber") || desc.includes("lyft") || desc.includes("taxi") || desc.includes("parking") || desc.includes("transit") || desc.includes("bus") || desc.includes("train") || desc.includes("engen")) {
    return "Transportation";
  }
  if (desc.includes("electric") || desc.includes("water") || desc.includes("gas bill") || desc.includes("internet") || desc.includes("phone") || desc.includes("utility") || desc.includes("prepaid") || desc.includes("vodacom") || desc.includes("mtn") || desc.includes("telkom")) {
    return "Utilities";
  }
  if (desc.includes("netflix") || desc.includes("spotify") || desc.includes("movie") || desc.includes("theater") || desc.includes("game") || desc.includes("entertainment") || desc.includes("muizenberg") || desc.includes("tasha")) {
    return "Entertainment";
  }
  if (desc.includes("amazon") || desc.includes("walmart") || desc.includes("target") || desc.includes("shop") || desc.includes("store") || desc.includes("retail") || desc.includes("ae ") || desc.includes("buitengracht")) {
    return "Shopping";
  }
  if (desc.includes("atm") || desc.includes("cash")) {
    return "Cash Withdrawal";
  }
  if (desc.includes("capitec") || desc.includes("brought forward") || desc.includes("carried forward")) {
    return "Banking & Transfers";
  }
  if (desc.includes("salary") || desc.includes("deposit") || desc.includes("payment received") || desc.includes("transfer in") || desc.includes("income")) {
    return "Income";
  }
  if (desc.includes("pharmacy") || desc.includes("clicks") || desc.includes("dischem") || desc.includes("doctor") || desc.includes("hospital") || desc.includes("medical") || desc.includes("health")) {
    return "Healthcare";
  }
  return "Other";
}
const uploadStatement_createServerFn_handler = createServerRpc({
  id: "72c37bc8e38ad5b598bbdd79c277d79a0e65e3aa54d09cf41d362e35f807b1ee",
  name: "uploadStatement",
  filename: "src/server/statements.ts"
}, (opts) => uploadStatement.__executeServer(opts));
const uploadStatement = createServerFn({
  method: "POST"
}).handler(uploadStatement_createServerFn_handler, async ({
  data
}) => {
  try {
    console.log("Upload statement handler called");
    const {
      fileName,
      fileContent,
      userId,
      bankName,
      period
    } = data;
    console.log("Received data:", {
      fileName,
      userId,
      bankName,
      period,
      contentLength: fileContent?.length
    });
    if (!fileName || !fileContent || !userId) {
      throw new Error("File name, content, and userId are required");
    }
    const fileBlob = new Blob([fileContent], {
      type: "text/csv"
    });
    const file = new File([fileBlob], fileName, {
      type: "text/csv"
    });
    console.log("Uploading to R2...");
    const timestamp = Date.now();
    const fileKey = await uploadToR2(file, userId, `${timestamp}-${fileName}`);
    console.log("File uploaded to R2:", fileKey);
    console.log("Creating statement record...");
    const statementId = await statementQueries.create({
      user_id: userId,
      file_name: fileName,
      file_url: fileKey,
      bank_name: bankName || null,
      statement_period: period || null
    });
    console.log("Statement created with ID:", statementId);
    console.log("Parsing CSV content...");
    const parsedTransactions = parseCSV(fileContent);
    console.log("Parsed transactions count:", parsedTransactions.length);
    const transactions = parsedTransactions.map((txn) => ({
      statement_id: statementId,
      user_id: userId,
      transaction_date: txn.date,
      description: txn.description,
      amount: txn.amount,
      balance: txn.balance || null,
      category: categorizeTransaction(txn.description)
    }));
    console.log("Storing transactions in database...");
    await transactionQueries.bulkCreate(transactions);
    await statementQueries.updateStatus(statementId, "completed", transactions.length);
    console.log("Upload complete!");
    return {
      success: true,
      statementId,
      transactionCount: transactions.length
    };
  } catch (error) {
    console.error("Error uploading statement:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error occurred";
    throw new Error(`Failed to upload statement: ${errorMessage}`);
  }
});
const getStatements_createServerFn_handler = createServerRpc({
  id: "08c6de0a123e0e70fef5f3281ac17d8db832d84c4f3a7ff1c1238f6d4a032a9d",
  name: "getStatements",
  filename: "src/server/statements.ts"
}, (opts) => getStatements.__executeServer(opts));
const getStatements = createServerFn({
  method: "GET"
}).inputValidator((userId) => userId).handler(getStatements_createServerFn_handler, async ({
  data: userId
}) => {
  return await statementQueries.getByUserId(userId);
});
const getStatementById_createServerFn_handler = createServerRpc({
  id: "975d718445fcac1293973384dcf68034da93544544fb9e5251a9b157738128e2",
  name: "getStatementById",
  filename: "src/server/statements.ts"
}, (opts) => getStatementById.__executeServer(opts));
const getStatementById = createServerFn({
  method: "GET"
}).inputValidator((id) => id).handler(getStatementById_createServerFn_handler, async ({
  data: id
}) => {
  return await statementQueries.getById(id);
});
const getTransactionsByStatement_createServerFn_handler = createServerRpc({
  id: "fa826e0287f34a1a28be09ee6c085817e92ac490286398c8ba308e3da09e6036",
  name: "getTransactionsByStatement",
  filename: "src/server/statements.ts"
}, (opts) => getTransactionsByStatement.__executeServer(opts));
const getTransactionsByStatement = createServerFn({
  method: "GET"
}).inputValidator((statementId) => statementId).handler(getTransactionsByStatement_createServerFn_handler, async ({
  data: statementId
}) => {
  const transactions = await transactionQueries.getByStatementId(statementId);
  return transactions;
});
const getRecentTransactions_createServerFn_handler = createServerRpc({
  id: "ef35634f3427245dc14d66e0196446fa7fc7a440ad91c2dcac841494b576bcb6",
  name: "getRecentTransactions",
  filename: "src/server/statements.ts"
}, (opts) => getRecentTransactions.__executeServer(opts));
const getRecentTransactions = createServerFn({
  method: "GET"
}).inputValidator((data) => data).handler(getRecentTransactions_createServerFn_handler, async ({
  data
}) => {
  return await transactionQueries.getByUserId(data.userId, data.limit);
});
const getCategoryAnalysis_createServerFn_handler = createServerRpc({
  id: "4aa66870ad94fe39a4a27322d454a182c61b98ae52cece440bd01e0f62f505a7",
  name: "getCategoryAnalysis",
  filename: "src/server/statements.ts"
}, (opts) => getCategoryAnalysis.__executeServer(opts));
const getCategoryAnalysis = createServerFn({
  method: "GET"
}).inputValidator((statementId) => statementId).handler(getCategoryAnalysis_createServerFn_handler, async ({
  data: statementId
}) => {
  const categoryData = await transactionQueries.getCategoryAggregation(statementId);
  return categoryData;
});
export {
  getCategoryAnalysis_createServerFn_handler,
  getRecentTransactions_createServerFn_handler,
  getStatementById_createServerFn_handler,
  getStatements_createServerFn_handler,
  getTransactionsByStatement_createServerFn_handler,
  uploadStatement_createServerFn_handler
};
