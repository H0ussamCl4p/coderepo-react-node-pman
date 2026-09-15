import dotenv from "dotenv";

dotenv.config({ quiet: true });

import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { WorkspaceAccount } from "../features/auth/workspace-account.model.js";
import { Profile } from "../features/profiles/profile.model.js";
import { Collection } from "../features/collections/models/collection.model.js";
import { Folder } from "../features/collections/models/folder.model.js";
import { SavedRequest } from "../features/requests/models/request.model.js";
import { Environment } from "../features/environments/models/environment.model.js";
import { Execution } from "../features/executions/models/execution.model.js";
import { Run } from "../features/runs/models/run.model.js";
import { DemoItem } from "../features/demo/models/demo-item.model.js";
import { loadConfig } from "../shared/config/index.js";
import { demoColorFor } from "../shared/constants/demo-colors.js";

const config = loadConfig();

const DEMO_PASSWORD = "password123";
const PASSWORD_ROUNDS = 10;

const profileRows = [
	{
		name: "Alex Morgan",
		email: "alex.morgan@pman.dev",
		avatarColor: demoColorFor("alex.morgan@pman.dev"),
		isProfile: true,
		sortOrder: 1,
	},
	{
		name: "Jordan Smith",
		email: "jordan.smith@pman.dev",
		avatarColor: demoColorFor("jordan.smith@pman.dev"),
		isProfile: true,
		sortOrder: 2,
	},
	{
		name: "Taylor Johnson",
		email: "taylor.johnson@pman.dev",
		avatarColor: demoColorFor("taylor.johnson@pman.dev"),
		isProfile: true,
		sortOrder: 3,
	},
	{
		name: "Riley Parker",
		email: "riley.parker@pman.dev",
		avatarColor: demoColorFor("riley.parker@pman.dev"),
		isProfile: true,
		sortOrder: 4,
	},
	{
		name: "Casey Bennett",
		email: "casey.bennett@pman.dev",
		avatarColor: demoColorFor("casey.bennett@pman.dev"),
		isProfile: true,
		sortOrder: 5,
	},
];

async function clearDatabase() {
	console.log("Clearing existing PMan collections...");
	await Promise.all([
		Profile.deleteMany({}),
		WorkspaceAccount.deleteMany({}),
		Collection.deleteMany({}),
		Folder.deleteMany({}),
		SavedRequest.deleteMany({}),
		Environment.deleteMany({}),
		Execution.deleteMany({}),
		Run.deleteMany({}),
		DemoItem.deleteMany({}),
	]);
	await Promise.all([
		Profile.syncIndexes(),
		WorkspaceAccount.syncIndexes(),
		Collection.syncIndexes(),
		Folder.syncIndexes(),
		SavedRequest.syncIndexes(),
		Environment.syncIndexes(),
		Execution.syncIndexes(),
		Run.syncIndexes(),
		DemoItem.syncIndexes(),
	]);
}

async function seedProfiles() {
	console.log("\nSeeding profiles...");
	const profiles = await Profile.create(profileRows);
	console.log(`  Created ${profiles.length} profiles`);
	return profiles;
}

async function seedAccounts(profiles) {
	console.log("\nSeeding sign-in accounts...");
	const passwordHash = await bcrypt.hash(DEMO_PASSWORD, PASSWORD_ROUNDS);
	const allowedProfileIds = profiles.map((p) => p._id);
	const accounts = await WorkspaceAccount.create(
		profiles.map((profile) => ({
			name: profile.name,
			email: profile.email,
			passwordHash,
			allowedProfileIds,
		})),
	);
	console.log(`  Created ${accounts.length} accounts`);
	return accounts;
}

async function seedEnvironments(profiles) {
	console.log("\nSeeding environments...");
	const [alex, jordan, taylor] = profiles;
	const alexEnvs = await Environment.create([
		{
			name: "Local Demo Environment",
			profileId: alex._id,
			isDefault: true,
			variables: [
				{ key: "baseUrl", value: "http://localhost:8000/api/v1/demo", enabled: true },
				{ key: "demoToken", value: "demo-token-123", enabled: true },
				{ key: "apiKey", value: "demo-key-456", enabled: true },
				{ key: "servicePort", value: "8000", enabled: true },
			],
		},
		{
			name: "Local Staging Target",
			profileId: alex._id,
			isDefault: false,
			variables: [
				{ key: "baseUrl", value: "http://localhost:8000/api/v1/demo", enabled: true },
				{ key: "stagingApiKey", value: "staging-key-789", enabled: true },
				{ key: "environment", value: "staging", enabled: true },
			],
		},
	]);

	const jordanEnvs = await Environment.create([
		{
			name: "Local Development",
			profileId: jordan._id,
			isDefault: true,
			variables: [
				{ key: "baseUrl", value: "http://localhost:8000/api/v1/demo", enabled: true },
				{ key: "devToken", value: "dev-token-jordan", enabled: true },
			],
		},
	]);

	const taylorEnvs = await Environment.create([
		{
			name: "Testing Environment",
			profileId: taylor._id,
			isDefault: true,
			variables: [
				{ key: "baseUrl", value: "http://localhost:8000/api/v1/demo", enabled: true },
				{ key: "testToken", value: "test-token-taylor", enabled: true },
				{ key: "testVersion", value: "1.0.0", enabled: true },
			],
		},
	]);

	// Set activeEnvironmentId for all profiles
	await Profile.findByIdAndUpdate(alex._id, { activeEnvironmentId: alexEnvs[0]._id });
	await Profile.findByIdAndUpdate(jordan._id, { activeEnvironmentId: jordanEnvs[0]._id });
	await Profile.findByIdAndUpdate(taylor._id, { activeEnvironmentId: taylorEnvs[0]._id });
	console.log(`  Created ${alexEnvs.length + jordanEnvs.length + taylorEnvs.length} environments; set active environments`);
	return [...alexEnvs, ...jordanEnvs, ...taylorEnvs];
}

async function seedCollectionsAndRequests(profiles) {
	console.log("\nSeeding collections, folders, and requests...");
	const [alex] = profiles;

	// 1. PMan Demo API Suite
	const demoCollection = await Collection.create({
		name: "PMan Demo API Suite",
		description: "Built-in local test suite for automated validation, assertions, and echo checks.",
		profileId: alex._id,
		sortOrder: 0,
		auth: {
			type: "bearer",
			bearerToken: "{{demoToken}}",
		},
	});

	// 2. Folders
	const diagFolder = await Folder.create({
		name: "Diagnostics & Echo",
		collectionId: demoCollection._id,
		parentFolderId: null,
		profileId: alex._id,
		sortOrder: 0,
	});

	const crudFolder = await Folder.create({
		name: "Resource Operations",
		collectionId: demoCollection._id,
		parentFolderId: null,
		profileId: alex._id,
		sortOrder: 1,
	});

	// 3. Requests in Diagnostics
	await SavedRequest.create([
		{
			name: "Echo Request (JSON Body)",
			description: "Sends custom JSON payload and query parameters, mirrored by local demo API.",
			collectionId: demoCollection._id,
			folderId: diagFolder._id,
			profileId: alex._id,
			method: "POST",
			url: "{{baseUrl}}/echo",
			queryParams: [
				{ key: "source", value: "pman-client", enabled: true },
				{ key: "debug", value: "true", enabled: true },
			],
			headers: [
				{ key: "X-Client-App", value: "PMan", enabled: true },
				{ key: "Content-Type", value: "application/json", enabled: true },
			],
			body: {
				mode: "json",
				raw: JSON.stringify({ message: "Hello from PMan!", version: 1, author: "Alex Morgan" }, null, 2),
			},
			targetAuth: { type: "inherit" },
			checks: [
				{ type: "statusCode", expectedValue: "200", enabled: true },
				{ type: "maxLatency", expectedValue: "500", enabled: true },
			],
			sortOrder: 0,
		},
		{
			name: "Bearer Auth Verification",
			description: "Tests inheritable Bearer authentication against local demo endpoint.",
			collectionId: demoCollection._id,
			folderId: diagFolder._id,
			profileId: alex._id,
			method: "GET",
			url: "{{baseUrl}}/auth",
			targetAuth: { type: "inherit" },
			checks: [
				{ type: "statusCode", expectedValue: "200", enabled: true },
				{ type: "jsonBodyKey", property: "success", expectedValue: "true", enabled: true },
			],
			sortOrder: 1,
		},
		{
			name: "Status Code Simulation 200",
			description: "Simulates HTTP 200 OK.",
			collectionId: demoCollection._id,
			folderId: diagFolder._id,
			profileId: alex._id,
			method: "GET",
			url: "{{baseUrl}}/status/200",
			checks: [{ type: "statusCode", expectedValue: "200", enabled: true }],
			sortOrder: 2,
		},
		{
			name: "Simulated Latency Check",
			description: "Tests request execution with 150ms simulated latency.",
			collectionId: demoCollection._id,
			folderId: diagFolder._id,
			profileId: alex._id,
			method: "GET",
			url: "{{baseUrl}}/delay/150",
			checks: [
				{ type: "statusCode", expectedValue: "200", enabled: true },
				{ type: "maxLatency", expectedValue: "1000", enabled: true },
			],
			sortOrder: 3,
		},
	]);

	// 4. Requests in Resource Operations
	await SavedRequest.create([
		{
			name: "List Demo Items",
			description: "Retrieves all seeded in-memory items.",
			collectionId: demoCollection._id,
			folderId: crudFolder._id,
			profileId: alex._id,
			method: "GET",
			url: "{{baseUrl}}/items",
			checks: [{ type: "statusCode", expectedValue: "200", enabled: true }],
			sortOrder: 0,
		},
		{
			name: "Create Demo Item",
			description: "Posts a new resource item to the demo store.",
			collectionId: demoCollection._id,
			folderId: crudFolder._id,
			profileId: alex._id,
			method: "POST",
			url: "{{baseUrl}}/items",
			headers: [{ key: "Content-Type", value: "application/json", enabled: true }],
			body: {
				mode: "json",
				raw: JSON.stringify(
					{ name: "Widget Gamma", description: "Created via automated request suite", tags: ["demo", "pman"] },
					null,
					2,
				),
			},
			checks: [
				{ type: "statusCode", expectedValue: "201", enabled: true },
				{ type: "jsonBodyKey", property: "data.name", expectedValue: "Widget Gamma", enabled: true },
			],
			sortOrder: 1,
		},
	]);

	// 5. Additional Echo Services Collection for Alex
	const userCol = await Collection.create({
		name: "Public Echo Services",
		description: "Public test endpoints demonstrating local request resolution.",
		profileId: alex._id,
		sortOrder: 1,
		auth: { type: "none" },
	});

	await SavedRequest.create({
		name: "Health Ping",
		description: "Verifies local server health.",
		collectionId: userCol._id,
		folderId: null,
		profileId: alex._id,
		method: "GET",
		url: "http://localhost:8000/api/v1/health",
		checks: [{ type: "statusCode", expectedValue: "200", enabled: true }],
		sortOrder: 0,
	});

	// 6. Collections for Jordan Smith
	const [jordan] = profiles.slice(1);
	const jordanCollection = await Collection.create({
		name: "API Integration Tests",
		description: "Integration test suite for API validation.",
		profileId: jordan._id,
		sortOrder: 0,
		auth: {
			type: "bearer",
			bearerToken: "{{devToken}}",
		},
	});

	await SavedRequest.create([
		{
			name: "Fetch All Items",
			description: "Retrieves all items from demo store.",
			collectionId: jordanCollection._id,
			folderId: null,
			profileId: jordan._id,
			method: "GET",
			url: "{{baseUrl}}/items",
			targetAuth: { type: "inherit" },
			checks: [{ type: "statusCode", expectedValue: "200", enabled: true }],
			sortOrder: 0,
		},
		{
			name: "Create New Item",
			description: "Creates a new resource item.",
			collectionId: jordanCollection._id,
			folderId: null,
			profileId: jordan._id,
			method: "POST",
			url: "{{baseUrl}}/items",
			headers: [{ key: "Content-Type", value: "application/json", enabled: true }],
			body: {
				mode: "json",
				raw: JSON.stringify(
					{ name: "Integration Test Item", description: "Created by Jordan Smith", tags: ["integration", "test"] },
					null,
					2,
				),
			},
			targetAuth: { type: "inherit" },
			checks: [{ type: "statusCode", expectedValue: "201", enabled: true }],
			sortOrder: 1,
		},
	]);

	// 7. Collections for Taylor Johnson
	const [, , taylor] = profiles.slice(0, 3);
	const taylorCollection = await Collection.create({
		name: "Quality Assurance Suite",
		description: "QA test cases and validation workflows.",
		profileId: taylor._id,
		sortOrder: 0,
		auth: {
			type: "bearer",
			bearerToken: "{{testToken}}",
		},
	});

	await SavedRequest.create([
		{
			name: "Status Code Tests",
			description: "Tests HTTP status code simulation.",
			collectionId: taylorCollection._id,
			folderId: null,
			profileId: taylor._id,
			method: "GET",
			url: "{{baseUrl}}/status/200",
			targetAuth: { type: "none" },
			checks: [{ type: "statusCode", expectedValue: "200", enabled: true }],
			sortOrder: 0,
		},
		{
			name: "Performance Check",
			description: "Tests request latency tracking.",
			collectionId: taylorCollection._id,
			folderId: null,
			profileId: taylor._id,
			method: "GET",
			url: "{{baseUrl}}/delay/100",
			targetAuth: { type: "none" },
			checks: [
				{ type: "statusCode", expectedValue: "200", enabled: true },
				{ type: "maxLatency", expectedValue: "500", enabled: true },
			],
			sortOrder: 1,
		},
	]);

	// 8. Seed an initial Execution history item for Alex
	await Execution.create({
		profileId: alex._id,
		requestName: "Initial Echo Check",
		requestSnapshot: {
			method: "POST",
			url: "http://localhost:8000/api/v1/demo/echo",
			headers: { "content-type": "application/json" },
			body: '{"status":"ok"}',
			bodyMode: "json",
		},
		responseSnapshot: {
			status: 200,
			statusText: "OK",
			headers: { "content-type": "application/json" },
			body: '{"method":"POST","status":"ok"}',
			contentType: "application/json",
			isJson: true,
		},
		durationMs: 38,
		sizeBytes: 124,
		checkResults: [
			{ type: "statusCode", property: "", expectedValue: "200", actualValue: "200", passed: true, message: "Status code is 200" },
		],
	});

	console.log("  Created collections, folders, and saved requests for all profiles.");
}

async function seedDemoItems() {
	console.log("\nSeeding demo items...");
	const items = await DemoItem.create([
		{
			name: "Sample Item Alpha",
			description: "Default seeded test item",
			tags: ["demo", "api"],
		},
		{
			name: "Sample Item Beta",
			description: "Another demo resource",
			tags: ["test", "crud"],
		},
		{
			name: "Sample Item Gamma",
			description: "Third baseline demo item for testing CRUD operations",
			tags: ["demo", "extended"],
		},
	]);
	console.log(`  Created ${items.length} demo items`);
}

async function seed() {
	try {
		console.log("========================================");
		console.log("PMan Database Seeding");
		console.log("========================================\n");

		console.log("Connecting to MongoDB...");
		await mongoose.connect(config.mongodbUri);
		console.log("Connected to MongoDB");

		await clearDatabase();

		const profiles = await seedProfiles();
		await seedAccounts(profiles);
		await seedEnvironments(profiles);
		await seedCollectionsAndRequests(profiles);
		await seedDemoItems();

		const counts = await Promise.all([
			Profile.countDocuments(),
			WorkspaceAccount.countDocuments(),
			Environment.countDocuments(),
			Collection.countDocuments(),
			Folder.countDocuments(),
			SavedRequest.countDocuments(),
			Execution.countDocuments(),
			DemoItem.countDocuments(),
		]);

		console.log("\n========================================");
		console.log("Seeding completed successfully!");
		console.log("========================================");
		console.log("\nPMan Collection counts:");
		console.log(`  Profiles:     ${counts[0]}`);
		console.log(`  Accounts:     ${counts[1]}`);
		console.log(`  Environments: ${counts[2]}`);
		console.log(`  Collections:  ${counts[3]}`);
		console.log(`  Folders:      ${counts[4]}`);
		console.log(`  Requests:     ${counts[5]}`);
		console.log(`  Executions:   ${counts[6]}`);
		console.log(`  Demo Items:   ${counts[7]}`);
		console.log("\nDemo credentials:");
		for (const profile of profiles) {
			console.log(`  Email: ${profile.email} | Password: ${DEMO_PASSWORD}`);
		}
		console.log("========================================\n");
	} catch (error) {
		console.error("\nSeeding failed:", error.message);
		console.error(error.stack);
		process.exit(1);
	} finally {
		await mongoose.disconnect();
		console.log("Disconnected from MongoDB");
	}
}

seed();
