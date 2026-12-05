import { loadEnvFile } from "../src/lib/load-env";

loadEnvFile();

async function main() {
  const { prisma } = await import("../src/lib/db");
  const { processDueJobs } = await import("../src/lib/jobs");
  try {
    const summary = await processDueJobs();
    console.log(`Processed ${summary.processed} job(s): ${summary.completed} completed, ${summary.failed} failed.`);
    await prisma.$disconnect();
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    const { prisma } = await import("../src/lib/db");
    await prisma.$disconnect();
    process.exit(1);
  }
}

void main();
