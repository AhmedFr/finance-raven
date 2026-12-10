CREATE TABLE "accounts" (
	"id" text PRIMARY KEY NOT NULL,
	"bank" text NOT NULL,
	"label" text NOT NULL,
	"currency" text NOT NULL,
	"scope" text NOT NULL,
	"kind" text NOT NULL,
	"opening_date" text,
	"opening_amount" double precision
);
--> statement-breakpoint
CREATE TABLE "balance_snapshots" (
	"id" text PRIMARY KEY NOT NULL,
	"account_id" text NOT NULL,
	"statement_id" text,
	"date" text NOT NULL,
	"amount" double precision NOT NULL,
	"source" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "column_mappings" (
	"id" text PRIMARY KEY NOT NULL,
	"bank" text NOT NULL,
	"updated_at" text NOT NULL,
	"config" jsonb NOT NULL
);
--> statement-breakpoint
CREATE TABLE "ecb_rates" (
	"date" text NOT NULL,
	"currency" text NOT NULL,
	"per_eur" double precision NOT NULL,
	CONSTRAINT "ecb_rates_date_currency_pk" PRIMARY KEY("date","currency")
);
--> statement-breakpoint
CREATE TABLE "statement_files" (
	"statement_id" text PRIMARY KEY NOT NULL,
	"bytes" "bytea" NOT NULL,
	"mime" text NOT NULL,
	"size" integer NOT NULL,
	"sha256" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "statements" (
	"id" text PRIMARY KEY NOT NULL,
	"account_id" text NOT NULL,
	"reader_id" text NOT NULL,
	"file_name" text NOT NULL,
	"sha256" text NOT NULL,
	"period_start" text NOT NULL,
	"period_end" text NOT NULL,
	"imported_at" text NOT NULL,
	"transaction_count" integer NOT NULL,
	"has_file" boolean NOT NULL
);
--> statement-breakpoint
CREATE TABLE "transactions" (
	"id" text PRIMARY KEY NOT NULL,
	"account_id" text NOT NULL,
	"statement_id" text,
	"date" text NOT NULL,
	"amount" double precision NOT NULL,
	"currency" text NOT NULL,
	"raw_label" text NOT NULL,
	"counterparty" text,
	"fingerprint" text NOT NULL,
	"category_id" text,
	"transfer_pair_id" text,
	"entry_id" text,
	"tax_payment_ref" text,
	CONSTRAINT "transactions_account_fingerprint_unique" UNIQUE("account_id","fingerprint")
);
--> statement-breakpoint
ALTER TABLE "balance_snapshots" ADD CONSTRAINT "balance_snapshots_account_id_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."accounts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "statement_files" ADD CONSTRAINT "statement_files_statement_id_statements_id_fk" FOREIGN KEY ("statement_id") REFERENCES "public"."statements"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "statements" ADD CONSTRAINT "statements_account_id_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."accounts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_account_id_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."accounts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "balance_snapshots_account_idx" ON "balance_snapshots" USING btree ("account_id");--> statement-breakpoint
CREATE INDEX "column_mappings_bank_idx" ON "column_mappings" USING btree ("bank");--> statement-breakpoint
CREATE INDEX "statements_account_idx" ON "statements" USING btree ("account_id");--> statement-breakpoint
CREATE INDEX "transactions_date_idx" ON "transactions" USING btree ("date");