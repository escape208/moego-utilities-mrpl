
function USDollar(amount) {

    let amountFormatted = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
    });

    return amountFormatted.format(amount);

};

export default { USDollar };