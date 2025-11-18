function onOpen(): void {
    SpreadsheetApp.getUi().createMenu('Custom Functions')
        .addItem('+Weight Row', 'inputWeighInRow')
        .addItem('+Activity Row', 'inputActivityRow')
        .addToUi();
}