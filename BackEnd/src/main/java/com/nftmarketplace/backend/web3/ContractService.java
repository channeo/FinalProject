package com.nftmarketplace.backend.web3;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.core.io.Resource;
import org.springframework.core.io.ResourceLoader;
import org.web3j.abi.FunctionEncoder;
import org.web3j.abi.FunctionReturnDecoder;
import org.web3j.abi.TypeReference;
import org.web3j.abi.datatypes.Function;
import org.web3j.abi.datatypes.Type;
import org.web3j.abi.datatypes.generated.Uint256;
import org.web3j.protocol.Web3j;
import org.web3j.protocol.core.DefaultBlockParameterName;
import org.web3j.protocol.core.methods.request.Transaction;
import org.web3j.protocol.core.methods.response.EthCall;
import org.web3j.protocol.core.methods.response.TransactionReceipt;
import org.web3j.tx.gas.StaticGasProvider;
import org.web3j.crypto.Credentials;
import org.web3j.tx.RawTransactionManager;
import org.web3j.utils.Numeric;
import java.math.BigInteger;
import java.nio.file.Files;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
@Service
public class ContractService {
    private final Web3j web3j;
    private final Credentials credentials;
    private final StaticGasProvider gasProvider;
    private final ResourceLoader resourceLoader;
    private final RawTransactionManager txManager;
    @Value("${ethereum.chain-id}")
    private long chainId;

    @Value("${contract.nft}")
    private String nftAddress;

    @Value("${contract.token}")
    private String tokenAddress;

    @Value("${contract.factory}")
    private String factoryAddress;

    @Value("${contract.router}")
    private String routerAddress;
    public ContractService(Web3j web3j, Credentials credentials, StaticGasProvider gasProvider, ResourceLoader resourceLoader) {
        this.web3j = web3j;
        this.credentials = credentials;
        this.gasProvider = gasProvider;
        this.resourceLoader = resourceLoader;
        this.txManager = new RawTransactionManager(web3j, credentials, chainId);
    }
    private String loadAbi(String fileName) throws Exception {
        Resource resource = resourceLoader.getResource("classpath:abi/" + fileName);
        return new String(Files.readAllBytes(resource.getFile().toPath()));
    }
    
}
