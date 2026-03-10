import hre from "hardhat";

async function main() {
    const SupplyChainAudit = await hre.ethers.getContractFactory("SupplyChainAudit");
    const contract = await SupplyChainAudit.deploy();

    await contract.waitForDeployment();

    console.log(`SupplyChainAudit deployed to ${contract.target}`);
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
