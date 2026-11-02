package banktransfer;

import java.text.DecimalFormat;
import java.util.Scanner;

public class BankTransfer {

    static DecimalFormat format = new DecimalFormat("0.00");
    static Scanner input = new Scanner(System.in);

    public static void main(String[] args) {
        boolean running = true;
        int accountNumber, option = 0, maxOption = 0, step = 1;
        double depositValue, withdrawValue, balance = 10000.00;
        char accountType = 'S';

        System.out.println("----------------------------------------");
        System.out.println("     Project #3: Bank Transaction");
        System.out.println("             BSIT 1F-G1");
        System.out.println("              Members:");
        System.out.println("               ");
        System.out.println("        Pajarillaga, Bryan A.");
        System.out.println("        Crisostomo, Rencie S.     ");
        System.out.println("      Jalago, Vince Charles C.");
        System.out.println("----------------------------------------");
        accountNumber = getAccountNumber();

        while (running) {
            switch (step) {
                case 1: {
                    if (accountNumber >= 100 && accountNumber <= 110) {
                        System.out.println("----------------------------------------");
                        step = 2;
                    } else {
                        displayError();
                        running = exitProgram();
                        if (!running) {
                            break;
                        }
                        System.out.println("----------------------------------------");
                        accountNumber = getAccountNumber();
                    }
                    break;
                }
                case 2: {
                    System.out.print(" Choose Account Type \n [S] Savings Account(Acc No. 100 - 105)\n [C]Current Account(Acc No. 106 - 110) \n Account Type: ");
                    accountType = getCharToUpper();
                    if ((accountNumber >= 100 && accountNumber <= 105) && accountType == 'S') {
                        System.out.println("----------------------------------------");
                        maxOption = 3;
                        step = 3;
                    } else if ((accountNumber >= 106 && accountNumber <= 110) && accountType == 'C') {
                        System.out.println("----------------------------------------");
                        maxOption = 2;
                        step = 3;
                    } else {
                        displayError();
                        running = exitProgram();
                        if (!running) {
                            break;
                        }
                    }
                    break;
                }
                case 3: {
                    System.out.println("            Bank Transfer");
                    System.out.println("----------------------------------------");
                    System.out.println(" Select the number of your option: ");
                    System.out.println(" [1] Check Balance");
                    System.out.println(" [2] Deposit");
                    if (accountType == 'S') {
                        System.out.println(" [3] Withdraw");
                    }
                    System.out.println(" [0] Exit");
                    System.out.print(" Enter option: ");
                    option = input.nextInt();

                    if (option <= maxOption && option >= 0) {
                        System.out.println("----------------------------------------");
                        step = 4;
                    } else {
                        displayError();
                        running = exitProgram();
                        if (!running) {
                            break;
                        }
                        System.out.println("----------------------------------------");
                    }
                    break;
                }
                case 4:
                    switch (option) {
                        case 0:
                            running = false;
                            break;
                        case 1:
                            System.out.println(" Current Balance: " + format.format(balance) + " Pesos");
                            System.out.println("----------------------------------------");
                            step = 3;
                            break;
                        case 2: {
                            char choiceProceedings;
                            boolean errorYesOrNo = true;
                            depositValue = getWithdrawalOrDepositValue(option);
                            while (errorYesOrNo) {
                                choiceProceedings = getChoiceProceedings();
                                switch (choiceProceedings) {
                                    case 'Y':
                                        balance += depositValue;
                                        System.out.println("----------------------------------------");
                                        System.out.println(" You have deposited  : " + format.format(depositValue) + " Pesos");
                                        System.out.println("----------------------------------------");
                                        step = 3;
                                        errorYesOrNo = false;
                                        break;
                                    case 'N':
                                        System.out.println("----------------------------------------");
                                        System.out.println(" Transaction Cancelled");
                                        System.out.println("----------------------------------------");
                                        step = 3;
                                        errorYesOrNo = false;
                                        break;
                                    default:
                                        displayError();
                                        running = exitProgram();
                                        if (!running) {
                                            break;
                                        }
                                }
                            }
                            break;
                        }
                        case 3: {
                            char choiceProceedings;
                            double initialCalculation;
                            boolean errorYesOrNo = true;
                            withdrawValue = getWithdrawalOrDepositValue(option);
                            while (errorYesOrNo) {
                                choiceProceedings = getChoiceProceedings(); //inputs yes or no

                                switch (choiceProceedings) {
                                    case 'Y':
                                        initialCalculation = balance - withdrawValue;
                                        if (initialCalculation >= 500) {
                                            balance = initialCalculation;
                                            System.out.println("----------------------------------------");
                                            System.out.println(" You have withdrawn  : " + format.format(withdrawValue) + " Pesos");
                                            System.out.println("----------------------------------------");
                                            step = 3;
                                        } else {
                                            System.out.println("----------------------------------------");
                                            System.out.println(" Insufficient Balance. You must maintain a minimum balance of 500 Pesos!");
                                            System.out.println("----------------------------------------");
                                            step = 3;
                                        }
                                        errorYesOrNo = false;
                                        break;
                                    case 'N':
                                        System.out.println("----------------------------------------");
                                        System.out.println(" Transaction Cancelled");
                                        System.out.println("----------------------------------------");
                                        step = 3;
                                        errorYesOrNo = false;
                                        break;
                                    default:
                                        displayError();
                                        running = exitProgram();
                                        if (!running) {
                                            break;
                                        }
                                }
                            }
                            break;
                        }
                    }
                    break;
            }
        }
    }

    public static void displayError() {
        System.out.println("----------------------------------------");
        System.out.println("  Invalid Input! Please try again.");
        System.out.println("----------------------------------------");
    }

    public static int getAccountNumber() {
        int accNum;
        System.out.println(" Account Numbers (100-110)");
        System.out.print(" Account Number: ");
        accNum = input.nextInt();
        return accNum;
    }

    public static double getWithdrawalOrDepositValue(int option) {
        double amount;
        do {
            if (option == 2) {
                System.out.print(" Deposit value  :  ");
            } else {
                System.out.print(" Withdraw value  :  ");
            }
            amount = input.nextDouble();

            if (amount <= 0) {
                System.out.println(" Negative and zero numbers are not allowed! Please try again.");
            }
        } while (amount <= 0);
        return amount;
    }

    public static char getChoiceProceedings() {
        char choiceProceedings;
        System.out.print(" Confirm Transaction (Y/N)  :  ");
        choiceProceedings = getCharToUpper();
        return choiceProceedings;
    }

    public static char getCharToUpper() {
        char c = input.next().charAt(0);
        c = Character.toUpperCase(c);
        return c;
    }

    public static boolean exitProgram() {
        while (true) {
            char yesOrNo;
            System.out.print("Try again? (Y/N): ");
            yesOrNo = input.next().charAt(0);
            yesOrNo = Character.toUpperCase(yesOrNo);
            if (yesOrNo == 'N') {
                return false;
            } else if (yesOrNo == 'Y') {
                return true;
            } else {
                displayError();
            }
        }
    }
}
