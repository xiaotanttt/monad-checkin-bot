const { ethers } = require('ethers');
const fs = require('fs');
const { HttpsProxyAgent } = require('https-proxy-agent');
const path = require('path');

// --- 配置 ---
const MONAD_CONFIG = {
    name: 'Monad Testnet',
    chainId: 10143,
    symbol: 'MON',
    rpc: 'https://testnet-rpc.monad.xyz'
};

const CHECKIN_CONTRACT_ADDRESS = '0x703e753E9a2aCa1194DED65833EAec17dcFeAc1b';
const CHECKIN_ABI = [
    {
        "inputs": [],
        "name": "checkIn",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
    }
];

const PRIVATE_KEYS_FILE = path.join(__dirname, '..', 'config', 'private_keys.txt');
const PROXIES_FILE = path.join(__dirname, '..', 'config', 'proxies.txt');

// --- 辅助函数 ---

/**
 * 从文件读取行到数组
 * @param {string} filePath 文件路径
 * @returns {string[]} 文件中的行数组
 */
function readLinesFromFile(filePath) {
    try {
        const fileContent = fs.readFileSync(filePath, 'utf-8');
        return fileContent.split(/\r?\n/).filter(line => line.trim() !== '');
    } catch (error) {
        console.error(`❌ 读取文件失败: ${filePath}`, error.message);
        return [];
    }
}

/**
 * 获取一个随机代理
 * @param {string[]} proxies 代理列表
 * @returns {string|null} 随机选择的代理URL
 */
function getRandomProxy(proxies) {
    if (proxies.length === 0) return null;
    const randomIndex = Math.floor(Math.random() * proxies.length);
    return proxies[randomIndex];
}

/**
 * 为 Ethers 创建一个自定义的 fetch 函数，使其支持代理
 * @param {string} proxyUrl 代理URL
 * @returns {Function} 自定义的 fetch 函数
 */
function createProxyFetch(proxyUrl) {
    const agent = new HttpsProxyAgent(proxyUrl);
    const _fetch = global.fetch;

    return function(url, options) {
        return _fetch(url, {
            ...options,
            agent: agent
        });
    }
}

// --- 主函数 ---
async function main() {
    console.log('🚀 启动 Monad 批量签到脚本...');

    const privateKeys = readLinesFromFile(PRIVATE_KEYS_FILE);
    const proxies = readLinesFromFile(PROXIES_FILE);

    if (privateKeys.length === 0) {
        console.error(`❌ 在 ${PRIVATE_KEYS_FILE} 中没有找到私钥。`);
        return;
    }

    console.log(`🔑 发现 ${privateKeys.length} 个私钥。`);
    console.log(`🌐 发现 ${proxies.length} 个代理。`);

    for (let i = 0; i < privateKeys.length; i++) {
        const privateKey = privateKeys[i];
        console.log(`
--- [${i + 1}/${privateKeys.length}] ---`);

        let provider;
        const proxy = getRandomProxy(proxies);

        if (proxy) {
            console.log(`🔄 使用代理: ${proxy.split('@')[1]}`); // 隐藏用户名和密码
            const proxyFetch = createProxyFetch(proxy);
            provider = new ethers.JsonRpcProvider(MONAD_CONFIG.rpc, undefined, { fetch: proxyFetch });
        } else {
            console.log('🔄 不使用代理');
            provider = new ethers.JsonRpcProvider(MONAD_CONFIG.rpc);
        }

        const wallet = new ethers.Wallet(privateKey, provider);
        console.log(`📍 钱包地址: ${wallet.address}`);

        try {
            // 检查余额
            const balance = await provider.getBalance(wallet.address);
            const balanceInMON = ethers.formatEther(balance);
            console.log(`💰 钱包余额: ${balanceInMON} MON`);

            if (parseFloat(balanceInMON) < 0.001) {
                console.warn('⚠️ 余额过低，可能无法支付Gas费用。');
            }

            // 创建合约实例并签到
            const contract = new ethers.Contract(CHECKIN_CONTRACT_ADDRESS, CHECKIN_ABI, wallet);
            console.log(`⏳ 正在为 ${wallet.address} 调用 checkIn()...`);

            const tx = await contract.checkIn({
                gasPrice: ethers.parseUnits('55', 'gwei')
            });

            console.log(`   交易哈希: ${tx.hash}`);
            const receipt = await tx.wait();

            if (receipt.status === 1) {
                console.log(`✅ 签到成功! 区块: ${receipt.blockNumber}`);
            } else {
                console.log(`❌ 交易失败，回执状态为0。`);
            }

        } catch (error) {
            console.error(`❌ 处理钱包 ${wallet.address} 时发生错误:`, error.message);
            if (error.cause) {
                 console.error('   根本原因:', error.cause.message);
            }
        }
        
        // 在处理下一个密钥之前稍作延迟
        await new Promise(resolve => setTimeout(resolve, 2000)); 
    }

    console.log(`
🎉 所有钱包处理完毕！`);
}

// --- 脚本执行 ---
if (require.main === module) {
    main().catch(error => {
        console.error('💥 脚本执行时发生严重错误:', error);
        process.exit(1);
    });
}